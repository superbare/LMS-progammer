<?php

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

initApi('POST');

$session = requireLogin();
$role = (string) $session['role'];
$userId = (int) $session['id'];

$config = getRoleTableConfig($role);
if ($config === null) {
    sendError('Peran pengguna tidak dikenal.', 403);
}

if (empty($_FILES['foto']) || $_FILES['foto']['error'] !== UPLOAD_ERR_OK) {
    sendError('Silakan pilih berkas foto yang valid (JPG, PNG, atau WEBP maksimal 2 MB).', 400);
}

$file = $_FILES['foto'];
if ($file['size'] > 2 * 1024 * 1024) {
    sendError('Ukuran foto maksimal 2 MB.', 400);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
$allowedMimes = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
];
if (!isset($allowedMimes[$mime])) {
    sendError('Format foto harus JPG, PNG, atau WEBP.', 400);
}

$uploadDir = __DIR__ . '/../../uploads/profil';
if (!is_dir($uploadDir)) {
    @mkdir($uploadDir, 0777, true);
    @chmod($uploadDir, 0777);
}

$ext = $allowedMimes[$mime];
$filename = $role . '_' . $userId . '_' . time() . '.' . $ext;
$targetPath = $uploadDir . '/' . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    sendError('Gagal menyimpan berkas foto di server.', 500);
}

$relativeUrl = '../../backend/uploads/profil/' . $filename;

$database = new Database();
$db = $database->getConnection();

try {
    $oldStmt = $db->prepare(
        'SELECT foto_profil FROM ' . $config['table'] . ' WHERE ' . $config['primary'] . ' = :id LIMIT 1'
    );
    $oldStmt->execute([':id' => $userId]);
    $oldFoto = (string) ($oldStmt->fetchColumn() ?: '');
    if ($oldFoto !== '') {
        $oldFile = __DIR__ . '/../../uploads/profil/' . basename($oldFoto);
        if (is_file($oldFile) && basename($oldFoto) !== $filename) {
            @unlink($oldFile);
        }
    }

    $stmt = $db->prepare(
        'UPDATE ' . $config['table'] . ' SET foto_profil = :foto WHERE ' . $config['primary'] . ' = :id'
    );
    $stmt->execute([
        ':foto' => $relativeUrl,
        ':id'   => $userId,
    ]);

    $_SESSION['foto_profil'] = $relativeUrl;
    sendSuccess('Foto profil berhasil diperbarui.', ['foto_profil' => $relativeUrl]);
} catch (Throwable $e) {
    sendServerError($e, 'profil/upload_foto');
}
