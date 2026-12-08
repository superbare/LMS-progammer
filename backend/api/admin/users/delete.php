<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/users/delete.php
GUNA FILE   : Menghapus/menonaktifkan akun (siswa, pengajar, atau admin) dengan
              mekanisme Soft Delete (is_active = 0, deleted_at = NOW()) untuk
              mencegah error Foreign Key Constraint, serta Conditional Hard Delete
              bila user terbukti belum memiliki data transaksi relasional.
              Method : POST
              Body   : { role: "siswa"|"pengajar"|"admin", id: int, mode?: "soft"|"conditional" }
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
$mode = isset($body['mode']) && is_string($body['mode']) ? strtolower(trim($body['mode'])) : 'conditional';

$config = getRoleTableConfig($targetRole);
if ($config === null || $targetId < 1) {
    sendError('Parameter role atau ID pengguna tidak valid.', 400);
}

if (!in_array($mode, ['soft', 'conditional'], true)) {
    sendError('Mode hapus tidak valid.', 400);
}

if ($targetRole === 'admin' && $targetId === $adminId) {
    sendError('Anda tidak dapat menghapus akun admin yang sedang digunakan.', 400);
}

function countUserRelations(PDO $db, string $role, int $id): int
{
    $checks = [];
    if ($role === 'siswa') {
        $checks = [
            'SELECT COUNT(*) FROM kelas_siswa WHERE id_siswa = :id',
            'SELECT COUNT(*) FROM kehadiran WHERE id_siswa = :id',
            'SELECT COUNT(*) FROM pengumpulan_tugas WHERE id_siswa = :id',
            'SELECT COUNT(*) FROM percobaan_kuis WHERE id_siswa = :id',
            'SELECT COUNT(*) FROM materi_selesai WHERE id_siswa = :id',
        ];
    } elseif ($role === 'pengajar') {
        $checks = [
            'SELECT COUNT(*) FROM kelas_pengajar WHERE id_pengajar = :id',
            'SELECT COUNT(*) FROM materi WHERE id_pengajar = :id',
            'SELECT COUNT(*) FROM tugas WHERE id_pengajar = :id',
            'SELECT COUNT(*) FROM kuis WHERE id_pengajar = :id',
            'SELECT COUNT(*) FROM absensi WHERE id_pengajar = :id',
        ];
    } else {
        $checks = [
            'SELECT COUNT(*) FROM admin_audit_logs WHERE id_admin = :id',
        ];
    }

    $total = 0;
    foreach ($checks as $sql) {
        $stmt = $db->prepare($sql);
        $stmt->execute([':id' => $id]);
        $total += (int) $stmt->fetchColumn();
    }
    return $total;
}

function writeAdminAuditLog(PDO $db, int $adminId, string $aksi, string $targetRole, int $targetId, string $detail): void
{
    $stmt = $db->prepare(
        'INSERT INTO admin_audit_logs (id_admin, aksi, target_role, target_id, detail, ip_address)
         VALUES (:id_admin, :aksi, :target_role, :target_id, :detail, :ip)'
    );
    $stmt->execute([
        ':id_admin'    => $adminId,
        ':aksi'        => $aksi,
        ':target_role' => $targetRole,
        ':target_id'   => $targetId,
        ':detail'      => mb_substr($detail, 0, 255, 'UTF-8'),
        ':ip'          => $_SERVER['REMOTE_ADDR'] ?? null,
    ]);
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

    $relationCount = countUserRelations($db, $targetRole, $targetId);

    if ($mode === 'conditional' && $relationCount === 0) {
        $del = $db->prepare(
            'DELETE FROM ' . $config['table'] . ' WHERE ' . $config['primary'] . ' = :id'
        );
        $del->execute([':id' => $targetId]);

        writeAdminAuditLog(
            $db,
            $adminId,
            'HARD_DELETE_USER',
            $targetRole,
            $targetId,
            "Hard delete {$targetRole} {$user['kode']} ({$user['nama']}) karena belum memiliki data transaksi."
        );

        $db->commit();
        sendSuccess('Akun belum memiliki riwayat transaksi sehingga dihapus permanen (Conditional Hard Delete).', [
            'mode'             => 'hard',
            'role'             => $targetRole,
            'id'               => $targetId,
            'relasi_ditemukan' => 0,
        ]);
    }

    if ((int) $user['is_active'] === 0) {
        $db->rollBack();
        sendError('Akun tersebut sudah dalam status nonaktif (Soft Deleted).', 409);
    }

    $upd = $db->prepare(
        'UPDATE ' . $config['table'] . '
            SET is_active = 0, deleted_at = NOW()
          WHERE ' . $config['primary'] . ' = :id'
    );
    $upd->execute([':id' => $targetId]);

    writeAdminAuditLog(
        $db,
        $adminId,
        'SOFT_DELETE_USER',
        $targetRole,
        $targetId,
        "Soft delete {$targetRole} {$user['kode']} ({$user['nama']}); relasi aktif={$relationCount}."
    );

    $db->commit();
    sendSuccess('Akun berhasil dinonaktifkan (Soft Delete) untuk menjaga integritas data riwayat.', [
        'mode'             => 'soft',
        'role'             => $targetRole,
        'id'               => $targetId,
        'relasi_ditemukan' => $relationCount,
    ]);
} catch (Throwable $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    sendServerError($error, 'admin/users/delete');
}
