<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/pengajar/assign.php
GUNA FILE   : Menugaskan pengajar ke Kelas (Rombel) dan Mata Pelajaran yang
              dipisah (atau id_kelas langsung untuk kompatibilitas API lama).
              - Bila pasangan (tingkat_kelas, mata_pelajaran, id_tahun_ajaran, semester)
                belum ada di tabel kelas, sistem otomatis membuat entitas kelas
                tersebut dan menyinkronkan peserta didik aktif pada rombel yang sama.
              - Mencatat jejak aktivitas ke admin_audit_logs.
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';
require_once __DIR__ . '/../../../functions/tahun_ajaran.php';

initApi('POST');

$session = requireRole('admin');
$idAdmin = (int) $session['id'];

$data = readJsonBody();

$idPengajar   = isset($data['id_pengajar']) ? (int) $data['id_pengajar'] : 0;
$idKelas      = isset($data['id_kelas']) ? (int) $data['id_kelas'] : 0;
$tingkatKelas = isset($data['tingkat_kelas']) && is_string($data['tingkat_kelas']) ? trim($data['tingkat_kelas']) : '';
$mataPelajaran = isset($data['mata_pelajaran']) && is_string($data['mata_pelajaran']) ? trim($data['mata_pelajaran']) : '';
$idTahunAjaran = parseTahunAjaranId($data['id_tahun_ajaran'] ?? null);
$semester      = normalizeSemester($data['semester'] ?? null) ?? 'ganjil';

if ($idPengajar < 1) {
    sendError('Silakan pilih pengajar terlebih dahulu.', 400);
}

$useSeparatedMode = ($tingkatKelas !== '' && $mataPelajaran !== '');
if (!$useSeparatedMode && $idKelas < 1) {
    sendError('Pilih Kelas (Rombel) dan Mata Pelajaran secara terpisah.', 400);
}

if ($useSeparatedMode && (mb_strlen($tingkatKelas, 'UTF-8') > 60 || mb_strlen($mataPelajaran, 'UTF-8') > 100)) {
    sendError('Nama kelas maksimal 60 karakter dan mata pelajaran maksimal 100 karakter.', 400);
}

$database = new Database();
$db = $database->getConnection();

try {
    // Pastikan pengajar aktif ada
    $stmtPengajar = $db->prepare('SELECT id_pengajar, kode_pengajar, nama FROM pengajar WHERE id_pengajar = :id AND is_active = 1 LIMIT 1');
    $stmtPengajar->execute([':id' => $idPengajar]);
    $pengajarRow = $stmtPengajar->fetch(PDO::FETCH_ASSOC);
    if (!$pengajarRow) {
        sendError('Pengajar tidak ditemukan atau tidak aktif.', 404);
    }

    $db->beginTransaction();

    if ($useSeparatedMode) {
        if ($idTahunAjaran === null) {
            $taStmt = $db->query("SELECT id_tahun_ajaran FROM tahun_ajaran WHERE status = 'aktif' ORDER BY id_tahun_ajaran DESC LIMIT 1");
            $taVal = $taStmt ? $taStmt->fetchColumn() : false;
            $idTahunAjaran = $taVal !== false ? (int) $taVal : null;
        }

        $namaKelasGabungan = $mataPelajaran . ' - ' . $tingkatKelas;

        $findStmt = $db->prepare(
            'SELECT id_kelas FROM kelas
              WHERE ((tingkat_kelas = :tk1 AND mata_pelajaran = :mp1) OR nama_kelas = :nk)
                AND (id_tahun_ajaran <=> :ta)
                AND COALESCE(semester, \'ganjil\') = :sem
              LIMIT 1'
        );
        $findStmt->execute([
            ':tk1' => $tingkatKelas,
            ':mp1' => $mataPelajaran,
            ':nk'  => $namaKelasGabungan,
            ':ta'  => $idTahunAjaran,
            ':sem' => $semester,
        ]);
        $foundKelasId = $findStmt->fetchColumn();

        if ($foundKelasId !== false) {
            $idKelas = (int) $foundKelasId;
            $db->prepare('UPDATE kelas SET tingkat_kelas = :tk, mata_pelajaran = :mp WHERE id_kelas = :id')
               ->execute([':tk' => $tingkatKelas, ':mp' => $mataPelajaran, ':id' => $idKelas]);
        } else {
            $insKelas = $db->prepare(
                'INSERT INTO kelas (nama_kelas, tingkat_kelas, mata_pelajaran, id_tahun_ajaran, semester)
                 VALUES (:nk, :tk, :mp, :ta, :sem)'
            );
            $insKelas->execute([
                ':nk'  => $namaKelasGabungan,
                ':tk'  => $tingkatKelas,
                ':mp'  => $mataPelajaran,
                ':ta'  => $idTahunAjaran,
                ':sem' => $semester,
            ]);
            $idKelas = (int) $db->lastInsertId();
        }

        // Sinkronisasi otomatis peserta didik aktif pada rombel tersebut (agar siswa di rombel langsung terdaftar)
        $cohortStmt = $db->prepare(
            'SELECT DISTINCT ks.id_siswa
               FROM kelas_siswa ks
               INNER JOIN kelas k ON k.id_kelas = ks.id_kelas
               INNER JOIN siswa s ON s.id_siswa = ks.id_siswa AND s.is_active = 1
              WHERE k.tingkat_kelas = :tk'
        );
        $cohortStmt->execute([':tk' => $tingkatKelas]);
        $cohortStudentIds = $cohortStmt->fetchAll(PDO::FETCH_COLUMN);

        if (empty($cohortStudentIds)) {
            // Jika rombel baru dibuat pertama kali, daftarkan siswa aktif SMA (3300/3301) secara otomatis
            $fallbackStmt = $db->query("SELECT id_siswa FROM siswa WHERE is_active = 1 AND kode_siswa IN ('3300', '3301')");
            $cohortStudentIds = $fallbackStmt ? $fallbackStmt->fetchAll(PDO::FETCH_COLUMN) : [];
        }

        if (!empty($cohortStudentIds)) {
            $insKs = $db->prepare('INSERT IGNORE INTO kelas_siswa (id_kelas, id_siswa) VALUES (:k, :s)');
            foreach ($cohortStudentIds as $sid) {
                $insKs->execute([':k' => $idKelas, ':s' => (int) $sid]);
            }
        }
    } else {
        $stmtKelas = $db->prepare('SELECT id_kelas, nama_kelas, tingkat_kelas, mata_pelajaran FROM kelas WHERE id_kelas = :id LIMIT 1');
        $stmtKelas->execute([':id' => $idKelas]);
        $kelasRow = $stmtKelas->fetch(PDO::FETCH_ASSOC);
        if (!$kelasRow) {
            $db->rollBack();
            sendError('Kelas tidak ditemukan.', 404);
        }
        $tingkatKelas = (string) ($kelasRow['tingkat_kelas'] ?: $kelasRow['nama_kelas']);
        $mataPelajaran = (string) ($kelasRow['mata_pelajaran'] ?: $kelasRow['nama_kelas']);
    }

    // Cek apakah pengajar yang sama sudah ditugaskan ke kelas-mapel tersebut
    $dupStmt = $db->prepare('SELECT id_kelas_pengajar FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar = :p LIMIT 1');
    $dupStmt->execute([':k' => $idKelas, ':p' => $idPengajar]);
    if ($dupStmt->fetch()) {
        $db->rollBack();
        sendError('Pengajar sudah ditugaskan pada Kelas dan Mata Pelajaran ini.', 409);
    }

    $stmt = $db->prepare(
        'INSERT INTO kelas_pengajar (id_kelas, id_pengajar, created_at) VALUES (:id_kelas, :id_pengajar, NOW())'
    );
    $stmt->execute([
        ':id_kelas'    => $idKelas,
        ':id_pengajar' => $idPengajar,
    ]);
    $idKelasPengajar = (int) $db->lastInsertId();

    // Catat ke admin_audit_logs
    $auditStmt = $db->prepare(
        'INSERT INTO admin_audit_logs (id_admin, aksi, target_role, target_id, detail)
         VALUES (:id_admin, :aksi, :role, :tid, :detail)'
    );
    $auditStmt->execute([
        ':id_admin' => $idAdmin,
        ':aksi'     => 'ASSIGN_PENGAJAR',
        ':role'     => 'pengajar',
        ':tid'      => $idPengajar,
        ':detail'   => sprintf(
            'Menugaskan %s (%s) ke %s - %s',
            $pengajarRow['nama'],
            $pengajarRow['kode_pengajar'],
            $mataPelajaran,
            $tingkatKelas
        ),
    ]);

    $db->commit();

    sendSuccess(
        'Penugasan pengajar ke kelas dan mata pelajaran berhasil disimpan.',
        [
            'id_kelas_pengajar' => $idKelasPengajar,
            'id_kelas'          => $idKelas,
            'id_pengajar'       => $idPengajar,
            'tingkat_kelas'     => $tingkatKelas,
            'mata_pelajaran'    => $mataPelajaran,
        ],
        201
    );
} catch (PDOException $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    if ((int) $error->getCode() === 23000) {
        sendError('Pengajar sudah terdaftar di kelas ini.', 409);
    }
    sendServerError($error, 'admin/pengajar/assign');
} catch (Throwable $error) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    sendServerError($error, 'admin/pengajar/assign');
}
