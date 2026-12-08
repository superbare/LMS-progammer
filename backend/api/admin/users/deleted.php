<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/users/deleted.php
GUNA FILE   : Mengambil daftar akun nonaktif (Soft Deleted) untuk fitur
              Recovery Admin beserta 30 catatan terbaru Admin Audit Trail.
              Method : GET
================================================================================
*/

declare(strict_types=1);

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('GET');
requireRole('admin');

$database = new Database();
$db = $database->getConnection();

try {
    $deletedStmt = $db->prepare(
        "SELECT 'siswa' AS role, id_siswa AS id, kode_siswa AS kode, nama, email, deleted_at
           FROM siswa WHERE is_active = 0
         UNION ALL
         SELECT 'pengajar' AS role, id_pengajar AS id, kode_pengajar AS kode, nama, email, deleted_at
           FROM pengajar WHERE is_active = 0
         UNION ALL
         SELECT 'admin' AS role, id_admin AS id, kode_admin AS kode, nama, email, deleted_at
           FROM admin WHERE is_active = 0
         ORDER BY deleted_at DESC"
    );
    $deletedStmt->execute();
    $deletedUsers = $deletedStmt->fetchAll(PDO::FETCH_ASSOC);

    $auditStmt = $db->prepare(
        'SELECT l.id_log, l.id_admin, a.kode_admin, a.nama AS nama_admin,
                l.aksi, l.target_role, l.target_id, l.detail, l.ip_address, l.created_at
           FROM admin_audit_logs l
          INNER JOIN admin a ON a.id_admin = l.id_admin
          ORDER BY l.id_log DESC
          LIMIT 30'
    );
    $auditStmt->execute();
    $auditLogs = $auditStmt->fetchAll(PDO::FETCH_ASSOC);

    sendSuccess('Data recovery akun dan audit trail berhasil diambil.', [
        'deleted_users' => $deletedUsers,
        'audit_logs'    => $auditLogs,
    ]);
} catch (Throwable $error) {
    sendServerError($error, 'admin/users/deleted');
}
