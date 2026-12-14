<?php

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

initApi('GET');

$session = requireLogin();
$role = (string) $session['role'];
$userId = (int) $session['id'];

$database = new Database();
$pdo = $database->getConnection();

try {
    $stmt = $pdo->prepare(
        "SELECT id_notifikasi, judul, pesan, tipe, tautan, is_read, dibaca_pada, created_at
         FROM notifikasi
         WHERE role_penerima = :role AND id_penerima = :uid
         ORDER BY is_read ASC, created_at DESC, id_notifikasi DESC
         LIMIT 20"
    );
    $stmt->execute([':role' => $role, ':uid' => $userId]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $cntStmt = $pdo->prepare(
        "SELECT COUNT(*) FROM notifikasi
         WHERE role_penerima = :role AND id_penerima = :uid AND is_read = 0"
    );
    $cntStmt->execute([':role' => $role, ':uid' => $userId]);
    $unreadCount = (int) $cntStmt->fetchColumn();

    sendSuccess('Daftar notifikasi berhasil diambil.', [
        'notifications' => $items,
        'unread_count'  => $unreadCount,
    ]);
} catch (Throwable $e) {
    sendServerError($e, 'notifikasi/list');
}
