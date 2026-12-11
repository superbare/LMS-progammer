<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "../../config/database.php";
require_once "../../functions/auth.php";
require_once "../../functions/response.php";

$session = requireLogin();
$role = (string) $session['role'];
$userId = (int) $session['id'];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendError('Method harus POST.', 405);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    $input = $_POST;
}

$markAll = !empty($input['all']);
$idNotif = isset($input['id_notifikasi']) ? (int) $input['id_notifikasi'] : 0;

try {
    if ($markAll) {
        $stmt = $pdo->prepare(
            "UPDATE notifikasi
             SET is_read = 1, dibaca_pada = NOW()
             WHERE role_penerima = :role AND id_penerima = :uid AND is_read = 0"
        );
        $stmt->execute([':role' => $role, ':uid' => $userId]);
    } elseif ($idNotif > 0) {
        $stmt = $pdo->prepare(
            "UPDATE notifikasi
             SET is_read = 1, dibaca_pada = NOW()
             WHERE id_notifikasi = :id AND role_penerima = :role AND id_penerima = :uid"
        );
        $stmt->execute([':id' => $idNotif, ':role' => $role, ':uid' => $userId]);
    } else {
        sendError('Parameter id_notifikasi atau all wajib diisi.', 400);
    }

    $cntStmt = $pdo->prepare(
        "SELECT COUNT(*) FROM notifikasi
         WHERE role_penerima = :role AND id_penerima = :uid AND is_read = 0"
    );
    $cntStmt->execute([':role' => $role, ':uid' => $userId]);

    sendSuccess([
        'unread_count' => (int) $cntStmt->fetchColumn(),
    ], 'Notifikasi ditandai sudah dibaca.');
} catch (Throwable $e) {
    sendError('Gagal memperbarui status notifikasi.', 500);
}
