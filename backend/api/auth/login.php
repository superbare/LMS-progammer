<?php
/*
================================================================================
LOKASI FILE : backend/api/auth/login.php

GUNA FILE :
    1. Menerima request login dari frontend/assets/js/auth.js.
    2. Memvalidasi token Cloudflare Turnstile melalui Siteverify.
    3. Menentukan role dari 2 karakter pertama kode (tabel kodetb), lalu
       memeriksa kode lengkap dan password di tabel sesuai role.
    4. Membuat session PHP jika login berhasil.
    5. Mengembalikan hasil dalam format JSON.

CATATAN :
    Ganti TURNSTILE_SECRET_KEY dengan secret key yang sesuai.
    Jangan gunakan test key untuk website produksi.
================================================================================
*/

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once "../../config/database.php";
require_once "../../config/app.php";
require_once "../../functions/auth.php";

sendRestrictedCorsHeaders('POST, OPTIONS');

/*
|--------------------------------------------------------------------------
| Konfigurasi Cloudflare Turnstile
|--------------------------------------------------------------------------
*/

const TURNSTILE_VERIFY_URL =
    "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/*
|--------------------------------------------------------------------------
| Fungsi untuk mengirim respons JSON
|--------------------------------------------------------------------------
*/

function sendJsonResponse($statusCode, array $response)
{
    http_response_code($statusCode);

    echo json_encode(
        $response,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

/*
|--------------------------------------------------------------------------
| Respons gagal login. Pesannya selalu sama, baik awalan kode tidak dikenal,
| kode tidak ada, maupun password salah, agar awalan yang valid tidak bisa
| ditebak. password_hash() meniru biaya password_verify() supaya lama
| responsnya tidak membedakan kasus-kasus itu.
|--------------------------------------------------------------------------
*/

function sendLoginFailed($password)
{
    password_hash($password, PASSWORD_DEFAULT);

    sendJsonResponse(401, [
        "success" => false,
        "message" => "Kode atau password salah."
    ]);
}

/*
|--------------------------------------------------------------------------
| Fungsi memverifikasi token CAPTCHA ke Cloudflare
|--------------------------------------------------------------------------
*/

function verifyTurnstileToken($token)
{
    if (!function_exists("curl_init")) {
        error_log("CAPTCHA: Ekstensi PHP cURL tidak tersedia.");

        return [
            "success" => false,
            "error" => "service_unavailable"
        ];
    }

    $postData = [
        "secret" => getTurnstileSecretKey(),
        "response" => $token
    ];

    $curl = curl_init(TURNSTILE_VERIFY_URL);

    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($postData),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2
    ]);

    $response = curl_exec($curl);
    $curlError = curl_error($curl);
    $httpStatus = curl_getinfo(
        $curl,
        CURLINFO_HTTP_CODE
    );

    curl_close($curl);

    // Jika Cloudflare tidak dapat dihubungi, tolak login.
    if ($response === false || $httpStatus !== 200) {
        error_log(
            "CAPTCHA Siteverify gagal: " .
            ($curlError ?: "HTTP " . $httpStatus)
        );

        return [
            "success" => false,
            "error" => "service_unavailable"
        ];
    }

    $result = json_decode($response, true);

    if (!is_array($result) || !isset($result["success"])) {
        error_log("CAPTCHA: Respons Siteverify tidak valid.");

        return [
            "success" => false,
            "error" => "service_unavailable"
        ];
    }

    return [
        "success" => $result["success"] === true,
        "error" => null
    ];
}

/*
|--------------------------------------------------------------------------
| 1. Pastikan request menggunakan metode POST
|--------------------------------------------------------------------------
*/

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Allow: POST");

    sendJsonResponse(405, [
        "success" => false,
        "message" => "Metode request tidak diizinkan."
    ]);
}

/*
|--------------------------------------------------------------------------
| 2. Baca data JSON dari auth.js
|--------------------------------------------------------------------------
*/

$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput);

if (
    !is_object($data) ||
    !isset($data->kode, $data->password) ||
    !is_string($data->kode) ||
    !is_string($data->password)
) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Data login tidak lengkap atau tidak valid."
    ]);
}

$kode = trim($data->kode);
$password = $data->password;

if (
    $kode === "" ||
    strlen($kode) < 2 ||
    strlen($password) < 4
) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Kode atau password tidak memenuhi ketentuan."
    ]);
}

/*
|--------------------------------------------------------------------------
| 3. Pastikan token CAPTCHA tersedia
|--------------------------------------------------------------------------
*/

$captchaToken = isset($data->captchaToken)
    && is_string($data->captchaToken)
        ? trim($data->captchaToken)
        : "";

if ($captchaToken === "") {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Silakan selesaikan verifikasi CAPTCHA."
    ]);
}

/*
|--------------------------------------------------------------------------
| 4. Verifikasi CAPTCHA sebelum memeriksa akun
|--------------------------------------------------------------------------
*/

$captchaResult = verifyTurnstileToken($captchaToken);

if (!$captchaResult["success"]) {
    if ($captchaResult["error"] === "service_unavailable") {
        sendJsonResponse(503, [
            "success" => false,
            "message" =>
                "Layanan verifikasi sedang tidak tersedia. Silakan coba lagi."
        ]);
    }

    sendJsonResponse(403, [
        "success" => false,
        "message" =>
            "Verifikasi CAPTCHA gagal atau kedaluwarsa. Silakan coba lagi."
    ]);
}

/*
|--------------------------------------------------------------------------
| 5. Peta role -> tabel (daftar putih, tidak pernah dari input pengguna)
|--------------------------------------------------------------------------
*/

$roleConfig = getAllRoleTableConfigs();

const LOGIN_MAX_FAILED_ATTEMPTS = 5;
const LOGIN_LOCK_MINUTES        = 15;

function getClientIp(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

function checkLoginRateLimit(PDO $db, string $kode, string $ip): void
{
    $stmt = $db->prepare(
        'SELECT failed_count, locked_until FROM login_attempts
          WHERE identifier = :identifier AND ip_address = :ip
          LIMIT 1'
    );
    $stmt->execute([':identifier' => $kode, ':ip' => $ip]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($row && !empty($row['locked_until']) && strtotime((string) $row['locked_until']) > time()) {
        $sisaMenit = max(1, (int) ceil((strtotime((string) $row['locked_until']) - time()) / 60));
        sendJsonResponse(429, [
            'success' => false,
            'message' => "Terlalu banyak percobaan login gagal. Coba lagi dalam {$sisaMenit} menit."
        ]);
    }
}

function recordFailedLoginAttempt(PDO $db, string $kode, string $ip): void
{
    $stmt = $db->prepare(
        'SELECT id_attempt, failed_count, locked_until FROM login_attempts
          WHERE identifier = :identifier AND ip_address = :ip
          LIMIT 1'
    );
    $stmt->execute([':identifier' => $kode, ':ip' => $ip]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row) {
        $db->prepare(
            'INSERT INTO login_attempts (identifier, ip_address, failed_count, locked_until)
             VALUES (:identifier, :ip, 1, NULL)'
        )->execute([':identifier' => $kode, ':ip' => $ip]);
        return;
    }

    $wasExpiredLock = !empty($row['locked_until']) && strtotime((string) $row['locked_until']) <= time();
    $nextCount = $wasExpiredLock ? 1 : ((int) $row['failed_count'] + 1);
    $lockedUntil = $nextCount >= LOGIN_MAX_FAILED_ATTEMPTS
        ? date('Y-m-d H:i:s', time() + (LOGIN_LOCK_MINUTES * 60))
        : null;

    $db->prepare(
        'UPDATE login_attempts
            SET failed_count = :cnt, locked_until = :locked
          WHERE id_attempt = :id'
    )->execute([
        ':cnt'    => $nextCount,
        ':locked' => $lockedUntil,
        ':id'     => (int) $row['id_attempt'],
    ]);
}

function clearLoginAttempts(PDO $db, string $kode, string $ip): void
{
    $db->prepare(
        'DELETE FROM login_attempts WHERE identifier = :identifier AND ip_address = :ip'
    )->execute([':identifier' => $kode, ':ip' => $ip]);
}

try {
    $database = new Database();
    $db = $database->getConnection();
    $clientIp = getClientIp();

    // 5b. Cek brute-force rate limiter sebelum memproses kredensial
    checkLoginRateLimit($db, $kode, $clientIp);

    /*
    |----------------------------------------------------------------------
    | 6. Tentukan role dari 2 karakter pertama kode (tabel kodetb)
    |----------------------------------------------------------------------
    */

    $kodePrefix = substr($kode, 0, 2);

    $roleStmt = $db->prepare(
        "SELECT role FROM kodetb WHERE kode = :prefix LIMIT 1"
    );

    $roleStmt->execute([
        ":prefix" => $kodePrefix
    ]);

    $roleRow = $roleStmt->fetch(PDO::FETCH_ASSOC);

    if (!$roleRow || !isset($roleConfig[$roleRow["role"]])) {
        recordFailedLoginAttempt($db, $kode, $clientIp);
        sendLoginFailed($password);
    }

    $role = $roleRow["role"];
    $config = $roleConfig[$role];

    /*
    |----------------------------------------------------------------------
    | 7. Periksa kode lengkap dan password di tabel sesuai role
    |----------------------------------------------------------------------
    */

    $query = "SELECT * FROM {$config['table']}
              WHERE {$config['kode_column']} = :kode
              LIMIT 1";

    $stmt = $db->prepare($query);

    $stmt->execute([
        ":kode" => $kode
    ]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !isset($user["password"])) {
        recordFailedLoginAttempt($db, $kode, $clientIp);
        sendLoginFailed($password);
    }

    if (array_key_exists('is_active', $user) && (int) $user['is_active'] !== 1) {
        sendJsonResponse(403, [
            "success" => false,
            "message" => "Akun Anda telah dinonaktifkan. Hubungi administrator."
        ]);
    }

    if (!password_verify($password, $user["password"])) {
        recordFailedLoginAttempt($db, $kode, $clientIp);
        sendJsonResponse(401, [
            "success" => false,
            "message" => "Kode atau password salah."
        ]);
    }

    clearLoginAttempts($db, $kode, $clientIp);

    /*
    |----------------------------------------------------------------------
    | 8. Buat session backend
    |----------------------------------------------------------------------
    */

    session_regenerate_id(true);

    $_SESSION["id"] = $user[$config["id_column"]];
    $_SESSION["role"] = $role;
    $_SESSION["nama"] = $user["nama"];
    $_SESSION["email"] = $user["email"] ?? null;
    $_SESSION["kode"] = $user[$config["kode_column"]] ?? $kode;
    $_SESSION["foto_profil"] = $user["foto_profil"] ?? null;
    $_SESSION["last_activity"] = time();

    /*
    |----------------------------------------------------------------------
    | 9. Kirim respons login berhasil ke auth.js (role ikut dikirim)
    |----------------------------------------------------------------------
    */

    sendJsonResponse(200, [
        "success" => true,
        "message" => "Login berhasil.",
        "session" => [
            "id" => $user[$config["id_column"]],
            "role" => $role,
            "nama" => $user["nama"],
            "email" => $user["email"] ?? null,
            "kode" => $user[$config["kode_column"]] ?? $kode,
            "foto_profil" => $user["foto_profil"] ?? null
        ]
    ]);

} catch (PDOException $e) {
    error_log("Login database error: " . $e->getMessage());

    sendJsonResponse(500, [
        "success" => false,
        "message" => "Terjadi kesalahan server. Silakan coba lagi."
    ]);
}