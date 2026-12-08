<?php
/*
================================================================================
LOKASI FILE : backend/api/profil/change_password.php
GUNA FILE   : Mengubah password pengguna yang sedang login (admin, pengajar,
              atau siswa) secara langsung dengan verifikasi password lama,
              hashing PASSWORD_BCRYPT, sanitasi sesi, dan pencegahan URL bypass.
              Method : POST
              Body   : { password_lama, password_baru, konfirmasi_password }
================================================================================
*/

declare(strict_types=1);

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

const PASSWORD_MIN_LEN = 8;
const PASSWORD_MAX_LEN = 72;

initApi('POST');

$session = requireLogin();
$role = (string) ($session['role'] ?? '');
$idPengguna = (int) ($session['id'] ?? 0);

$config = getRoleTableConfig($role);
if ($config === null || $idPengguna < 1) {
    sendError('Sesi pengguna tidak valid.', 403);
}

$body = readJsonBody();
$passwordLama = isset($body['password_lama']) && is_string($body['password_lama']) ? $body['password_lama'] : '';
$passwordBaru = isset($body['password_baru']) && is_string($body['password_baru']) ? $body['password_baru'] : '';
$konfirmasi   = isset($body['konfirmasi_password']) && is_string($body['konfirmasi_password']) ? $body['konfirmasi_password'] : '';

if ($passwordLama === '' || $passwordBaru === '' || $konfirmasi === '') {
    sendError('Password lama, password baru, dan konfirmasi password wajib diisi.', 400);
}

if (strlen($passwordBaru) < PASSWORD_MIN_LEN || strlen($passwordBaru) > PASSWORD_MAX_LEN) {
    sendError('Password baru harus terdiri dari ' . PASSWORD_MIN_LEN . ' sampai ' . PASSWORD_MAX_LEN . ' karakter.', 400);
}

if ($passwordBaru !== $konfirmasi) {
    sendError('Konfirmasi password baru tidak cocok.', 400);
}

if ($passwordLama === $passwordBaru) {
    sendError('Password baru tidak boleh sama dengan password lama.', 400);
}

$database = new Database();
$db = $database->getConnection();

try {
    $stmt = $db->prepare(
        'SELECT password, is_active FROM ' . $config['table'] . ' WHERE ' . $config['primary'] . ' = :id LIMIT 1'
    );
    $stmt->execute([':id' => $idPengguna]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row || (int) ($row['is_active'] ?? 1) !== 1) {
        sendError('Akun tidak ditemukan atau sudah dinonaktifkan.', 404);
    }

    if (empty($row['password']) || !password_verify($passwordLama, (string) $row['password'])) {
        sendError('Password lama tidak sesuai.', 400);
    }

    $newHash = password_hash($passwordBaru, PASSWORD_BCRYPT);
    $upd = $db->prepare(
        'UPDATE ' . $config['table'] . ' SET password = :password WHERE ' . $config['primary'] . ' = :id'
    );
    $upd->execute([
        ':password' => $newHash,
        ':id'       => $idPengguna,
    ]);

    // Regenerasi ID sesi setelah penggantian password untuk mencegah session fixation.
    session_regenerate_id(true);

    sendSuccess('Password berhasil diperbarui.');
} catch (Throwable $error) {
    sendServerError($error, 'profil/change_password');
}
