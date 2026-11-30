<?php
/**
 * Suite Pengujian Otomatis End-to-End & Keamanan LMS SMA (Pure PHP).
 * Mengikuti pola Arrange-Act-Assert untuk kasus normal, kasus batas (boundary),
 * dan kasus error pada Admin, Pengajar, dan Siswa.
 *
 * Cara menjalankan (pastikan XAMPP Apache & MySQL aktif):
 *   /Applications/XAMPP/xamppfiles/bin/php tests/run_tests.php
 */

declare(strict_types=1);

$baseUrl = rtrim(getenv('LMS_BASE_URL') ?: 'http://localhost/LMS', '/');
const TURNSTILE_TEST_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

$passed = 0;
$failed = 0;
$cookieFiles = [];

function createCookieJar(): string
{
    global $cookieFiles;
    $path = tempnam(sys_get_temp_dir(), 'lms_test_cookie_');
    $cookieFiles[] = $path;
    return $path;
}

register_shutdown_function(static function () use (&$cookieFiles): void {
    foreach ($cookieFiles as $file) {
        if (is_file($file)) {
            @unlink($file);
        }
    }
});

function httpRequest(string $method, string $path, ?string $cookieFile = null, ?array $jsonBody = null): array
{
    global $baseUrl;
    $url = $baseUrl . '/' . ltrim($path, '/');
    $ch = curl_init($url);

    $headers = [];
    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => strtoupper($method),
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_FOLLOWLOCATION => false,
    ];

    if ($cookieFile !== null) {
        $options[CURLOPT_COOKIEJAR] = $cookieFile;
        $options[CURLOPT_COOKIEFILE] = $cookieFile;
    }

    if ($jsonBody !== null) {
        $payload = json_encode($jsonBody, JSON_UNESCAPED_UNICODE);
        $options[CURLOPT_POSTFIELDS] = $payload;
        $headers[] = 'Content-Type: application/json';
    }

    if (!empty($headers)) {
        $options[CURLOPT_HTTPHEADER] = $headers;
    }

    curl_setopt_array($ch, $options);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);

    if ($raw === false) {
        return [$status, ['_curl_error' => $err]];
    }

    $decoded = json_decode($raw, true);
    return [$status, is_array($decoded) ? $decoded : $raw];
}

function loginAs(string $kode, string $password): array
{
    $jar = createCookieJar();
    [$status, $payload] = httpRequest('POST', 'backend/api/auth/login.php', $jar, [
        'kode'         => $kode,
        'password'     => $password,
        'captchaToken' => TURNSTILE_TEST_TOKEN,
    ]);
    return [$jar, $status, $payload];
}

function runTest(string $name, callable $fn): void
{
    global $passed, $failed;
    try {
        $fn();
        $passed++;
        echo "[PASS] {$name}\n";
    } catch (Throwable $e) {
        $failed++;
        fwrite(STDERR, "[FAIL] {$name}: {$e->getMessage()}\n");
    }
}

function assertTrue(bool $cond, string $msg): void
{
    if (!$cond) {
        throw new RuntimeException($msg);
    }
}

function assertEqual($expected, $actual, string $msg): void
{
    if ($expected !== $actual) {
        throw new RuntimeException($msg . ' (expected=' . var_export($expected, true) . ', actual=' . var_export($actual, true) . ')');
    }
}

// 1. Seluruh halaman HTML dapat diakses (200 OK)
runTest('01_semua_halaman_html_dapat_diakses', static function (): void {
    $rootDir = dirname(__DIR__);
    $frontendDir = $rootDir . DIRECTORY_SEPARATOR . 'frontend';
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($frontendDir));
    $htmlCount = 0;

    foreach ($it as $file) {
        if ($file->isFile() && strtolower($file->getExtension()) === 'html') {
            $htmlCount++;
            $rel = str_replace($rootDir . DIRECTORY_SEPARATOR, '', $file->getPathname());
            $rel = str_replace(DIRECTORY_SEPARATOR, '/', $rel);
            [$status] = httpRequest('GET', $rel);
            assertEqual(200, $status, "Halaman gagal dimuat: {$rel}");
        }
    }
    assertTrue($htmlCount >= 30, "Jumlah halaman HTML kurang dari 30: {$htmlCount}");
});

// 2. Akses tanpa login ditolak 401
runTest('02_akses_tanpa_login_ditolak_401', static function (): void {
    $endpoints = [
        'backend/api/admin/dashboard/stats.php',
        'backend/api/pengajar/kelas/list.php',
        'backend/api/siswa/kelas/list.php',
        'backend/api/profil/get.php',
    ];
    foreach ($endpoints as $ep) {
        [$status, $payload] = httpRequest('GET', $ep);
        assertEqual(401, $status, "Seharusnya 401 pada {$ep}");
        assertTrue(is_array($payload) && ($payload['success'] ?? true) === false, "Payload invalid pada {$ep}");
    }
});

// 3. Login kode/password salah ditolak seragam 401
runTest('03_login_salah_ditolak_seragam_401', static function (): void {
    [, $status, $payload] = loginAs('9999', 'salah123');
    assertEqual(401, $status, 'Status harus 401');
    assertEqual('Kode atau password salah.', $payload['message'] ?? '', 'Pesan login gagal harus seragam');
});

// 4. Kasus batas: password kurang dari 4 karakter ditolak 400
runTest('04_login_password_kurang_dari_batas_ditolak_400', static function (): void {
    [, $status, $payload] = loginAs('3300', '123');
    assertEqual(400, $status, 'Status harus 400');
    assertTrue(($payload['success'] ?? true) === false, 'Harus gagal');
});

// 5. Kontrol akses lintas role (RBAC) ditolak 403
runTest('05_kontrol_akses_lintas_role_ditolak_403', static function (): void {
    [$siswaJar, $stS] = loginAs('3300', '1234');
    [$guruJar, $stG] = loginAs('4400', '1234');
    assertEqual(200, $stS, 'Login siswa gagal');
    assertEqual(200, $stG, 'Login pengajar gagal');

    [$st1] = httpRequest('GET', 'backend/api/admin/dashboard/stats.php', $siswaJar);
    [$st2] = httpRequest('GET', 'backend/api/pengajar/materi/list.php', $siswaJar);
    [$st3] = httpRequest('GET', 'backend/api/admin/kelas/list.php', $guruJar);

    assertEqual(403, $st1, 'Siswa akses admin harus 403');
    assertEqual(403, $st2, 'Siswa akses pengajar harus 403');
    assertEqual(403, $st3, 'Pengajar akses admin harus 403');
});

// 6. Parameter injeksi SQL ditolak aman tanpa bocor detail SQL
runTest('06_parameter_injeksi_sql_ditolak_aman', static function (): void {
    [$guruJar, $stG] = loginAs('4400', '1234');
    assertEqual(200, $stG, 'Login pengajar gagal');

    [$status, $payload] = httpRequest(
        'GET',
        'backend/api/pengajar/absensi/list.php?id_kelas=' . rawurlencode('1 OR 1=1'),
        $guruJar
    );
    assertTrue(in_array($status, [400, 403], true), "Status harus 400/403, didapat {$status}");
    assertTrue(stripos(json_encode($payload), 'SQL') === false, 'Pesan error tidak boleh membocorkan detail SQL');
});

// 7. Sinkronisasi data 3 role (Admin 7700 -> Ibu Nur Siti 4400 -> Akbar 3300 & Budi 3301)
runTest('07_sinkronisasi_data_admin_pengajar_siswa', static function (): void {
    [$adminJar, $stA] = loginAs('7700', '1234');
    [$guruJar, $stG] = loginAs('4400', '1234');
    [$akbarJar, $stAk] = loginAs('3300', '1234');
    [$budiJar, $stBu] = loginAs('3301', '1234');
    assertEqual([200, 200, 200, 200], [$stA, $stG, $stAk, $stBu], 'Keempat akun simulasi harus login 200 OK');

    [, $stats] = httpRequest('GET', 'backend/api/admin/dashboard/stats.php', $adminJar);
    assertTrue((int) ($stats['data']['total_kelas'] ?? 0) >= 16, 'Total kelas admin minimal 16');

    [, $guruKelas] = httpRequest('GET', 'backend/api/pengajar/kelas/list.php', $guruJar);
    assertEqual(15, count($guruKelas['data'] ?? []), 'Ibu Nur Siti harus mengampu 15 kelas SMA');

    foreach (['Akbar' => $akbarJar, 'Budi' => $budiJar] as $nama => $jar) {
        [, $sk] = httpRequest('GET', 'backend/api/siswa/kelas/list.php', $jar);
        [, $sa] = httpRequest('GET', 'backend/api/siswa/absensi/list.php', $jar);
        [, $sr] = httpRequest('GET', 'backend/api/siswa/report.php?id_tahun_ajaran=all', $jar);

        assertEqual(15, count($sk['data'] ?? []), "{$nama} harus terdaftar di 15 kelas");
        assertTrue(count($sa['data'] ?? []) >= 40, "{$nama} harus memiliki riwayat presensi lengkap");
        assertEqual(15, count($sr['data']['capaian_mapel'] ?? []), "{$nama} harus memiliki 15 mapel di report");
    }
});

echo "\nRINGKASAN TEST: PASSED={$passed}, FAILED={$failed}\n";
exit($failed > 0 ? 1 : 0);
