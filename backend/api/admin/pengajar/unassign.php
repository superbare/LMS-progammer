<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/pengajar/unassign.php
GUNA FILE   : Menghapus satu baris penugasan pengajar (kelas_pengajar) oleh Admin
              dan mencatatnya ke admin_audit_logs.
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('POST');

$session = requireRole('admin');
$idAdmin = (int) $session['id'];

$body = readJsonBody();
$idKelasPengajar = isset($body['id_kelas_pengajar']) ? (int) $body['id_kelas_pengajar'] : 0;

if ($idKelasPengajar < 1) {
    sendError('ID penugasan tidak valid.', 400);
}

$database = new Database();
$db = $database->getConnection();

try {
    $stmt = $db->prepare(
        'SELECT kp.id_kelas_pengajar, kp.id_pengajar, p.nama AS nama_pengajar, p.kode_pengajar, k.nama_kelas
           FROM kelas_pengajar kp
           INNER JOIN pengajar p ON p.id_pengajar = kp.id_pengajar
           INNER JOIN kelas k ON k.id_kelas = kp.id_kelas
          WHERE kp.id_kelas_pengajar = :id
          LIMIT 1'
    );
    $stmt->execute([':id' => $idKelasPengajar]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row) {
        sendError('Data penugasan tidak ditemukan.', 404);
    }

    $db->beginTransaction();

    $db->prepare('DELETE FROM kelas_pengajar WHERE id_kelas_pengajar = :id')
       ->execute([':id' => $idKelasPengajar]);

    $db->prepare(
        'INSERT INTO admin_audit_logs (id_admin, aksi, target_role, target_id, detail)
         VALUES (:id_admin, :aksi, :role, :tid, :detail)'
    )->execute([
        ':id_admin' => $idAdmin,
        ':aksi'     => 'UNASSIGN_PENGAJAR',
        ':role'     => 'pengajar',
        ':tid'      => (int) $row['id_pengajar'],
        ':detail'   => sprintf('Menghapus penugasan %s (%s) dari %s', $row['nama_pengajar'], $row['kode_pengajar'], $row['nama_kelas']),
    ]);

    $db->commit();

    sendSuccess('Penugasan pengajar berhasil dihapus.', ['id_kelas_pengajar' => $idKelasPengajar]);
} catch (Throwable $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    sendServerError($error, 'admin/pengajar/unassign');
}
