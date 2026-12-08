<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/users/restore.php
GUNA FILE   : Memulihkan akun yang sebelumnya dinonaktifkan (Soft Deleted)
              serta mencatat aktivitas pemulihan ke admin_audit_logs.
              Method : POST
              Body   : { role: "siswa"|"pengajar"|"admin", id: int }
================================================================================
*/

declare(strict_types=1);

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('POST');

$session = requireRole('admin');
$adminId = (int) $session['id'];

$body = readJsonBody();
$targetRole = isset($body['role']) && is_string($body['role']) ? strtolower(trim($body['role'])) : '';
$targetId = isset($body['id']) && is_numeric($body['id']) ? (int) $body['id'] : 0;

$config = getRoleTableConfig($targetRole);
if ($config === null || $targetId < 1) {
    sendError('Parameter role atau ID pengguna tidak valid.', 400);
}

$database = new Database();
$db = $database->getConnection();

try {
    $db->beginTransaction();

    $find = $db->prepare(
        'SELECT ' . $config['primary'] . ' AS id, ' . $config['kode'] . ' AS kode, nama, is_active
           FROM ' . $config['table'] . '
          WHERE ' . $config['primary'] . ' = :id
          LIMIT 1'
    );
    $find->execute([':id' => $targetId]);
    $user = $find->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        $db->rollBack();
        sendError('Pengguna tidak ditemukan.', 404);
    }

    if ((int) $user['is_active'] === 1) {
        $db->rollBack();
        sendError('Akun tersebut sudah aktif.', 409);
    }

    $upd = $db->prepare(
        'UPDATE ' . $config['table'] . '
            SET is_active = 1, deleted_at = NULL
          WHERE ' . $config['primary'] . ' = :id'
    );
    $upd->execute([':id' => $targetId]);

    $audit = $db->prepare(
        'INSERT INTO admin_audit_logs (id_admin, aksi, target_role, target_id, detail, ip_address)
         VALUES (:id_admin, :aksi, :target_role, :target_id, :detail, :ip)'
    );
    $audit->execute([
        ':id_admin'    => $adminId,
        ':aksi'        => 'RESTORE_USER',
        ':target_role' => $targetRole,
        ':target_id'   => $targetId,
        ':detail'      => "Memulihkan akun {$targetRole} {$user['kode']} ({$user['nama']}).",
        ':ip'          => $_SERVER['REMOTE_ADDR'] ?? null,
    ]);

    $db->commit();
    sendSuccess('Akun berhasil dipulihkan dan dapat digunakan kembali.', [
        'role' => $targetRole,
        'id'   => $targetId,
    ]);
} catch (Throwable $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    sendServerError($error, 'admin/users/restore');
}
