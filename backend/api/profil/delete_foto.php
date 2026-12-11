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

$database = new Database();
$db = $database->getConnection();

try {
    $stmt = $db->prepare(
        'SELECT foto_profil FROM ' . $config['table'] . ' WHERE ' . $config['primary'] . ' = :id LIMIT 1'
    );
    $stmt->execute([':id' => $userId]);
    $oldPath = (string) ($stmt->fetchColumn() ?: '');

    if ($oldPath !== '') {
        $baseName = basename($oldPath);
        $diskPath = realpath(__DIR__ . '/../../uploads/profil/' . $baseName);
        $profilDir = realpath(__DIR__ . '/../../uploads/profil');
        if ($diskPath && $profilDir && strpos($diskPath, $profilDir . DIRECTORY_SEPARATOR) === 0 && is_file($diskPath)) {
            @unlink($diskPath);
        }
    }

    $upd = $db->prepare(
        'UPDATE ' . $config['table'] . ' SET foto_profil = NULL WHERE ' . $config['primary'] . ' = :id'
    );
    $upd->execute([':id' => $userId]);
    unset($_SESSION['foto_profil']);

    sendSuccess('Foto profil berhasil dihapus.', ['foto_profil' => null]);
} catch (Throwable $e) {
    sendServerError($e, 'profil/delete_foto');
}
