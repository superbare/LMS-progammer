<?php
/*
================================================================================
LOKASI FILE : backend/api/pengajar/absensi/export.php
GUNA FILE   : Export rekapitulasi absensi kelas ke format CSV/Excel (UTF-8 BOM)
              untuk Pengajar. Memanggil closeExpiredAbsensi() lebih dulu agar
              status sesi selalu sinkron dengan waktu server.
              Method : GET ?id_kelas=<int>
================================================================================
*/

declare(strict_types=1);

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';
require_once __DIR__ . '/../../../functions/absensi.php';

$session = requireRole('pengajar');
$idPengajar = (int) $session['id'];

$rawKelas = $_GET['id_kelas'] ?? '';
if (!is_string($rawKelas) || !ctype_digit($rawKelas) || (int) $rawKelas < 1) {
    initApi('GET');
    sendError('Parameter id_kelas tidak valid.', 400);
}
$idKelas = (int) $rawKelas;

$database = new Database();
$db = $database->getConnection();

try {
    $cek = $db->prepare(
        'SELECT k.nama_kelas
           FROM kelas k
          INNER JOIN kelas_pengajar kp ON kp.id_kelas = k.id_kelas
          WHERE k.id_kelas = :id_kelas AND kp.id_pengajar = :id_pengajar
          LIMIT 1'
    );
    $cek->execute([
        ':id_kelas'    => $idKelas,
        ':id_pengajar' => $idPengajar,
    ]);
    $kelas = $cek->fetch(PDO::FETCH_ASSOC);

    if (!$kelas) {
        initApi('GET');
        sendError('Anda tidak mengajar kelas ini.', 403);
    }

    // Sinkronkan status sesi kadaluarsa sebelum rekap di-export.
    closeExpiredAbsensi($db, $idKelas);

    $sesiStmt = $db->prepare(
        'SELECT id_absensi, tanggal, waktu_buka, waktu_tutup, status
           FROM absensi
          WHERE id_kelas = :id_kelas AND id_pengajar = :id_pengajar
          ORDER BY tanggal ASC, waktu_buka ASC'
    );
    $sesiStmt->execute([
        ':id_kelas'    => $idKelas,
        ':id_pengajar' => $idPengajar,
    ]);
    $sessions = $sesiStmt->fetchAll(PDO::FETCH_ASSOC);

    $siswaStmt = $db->prepare(
        'SELECT s.id_siswa, s.kode_siswa, s.nama
           FROM siswa s
          INNER JOIN kelas_siswa ks ON ks.id_siswa = s.id_siswa
          WHERE ks.id_kelas = :id_kelas AND s.is_active = 1
          ORDER BY s.nama ASC'
    );
    $siswaStmt->execute([':id_kelas' => $idKelas]);
    $students = $siswaStmt->fetchAll(PDO::FETCH_ASSOC);

    $attMap = [];
    if (!empty($sessions)) {
        $attStmt = $db->prepare(
            'SELECT kh.id_absensi, kh.id_siswa, kh.status
               FROM kehadiran kh
              INNER JOIN absensi a ON a.id_absensi = kh.id_absensi
              WHERE a.id_kelas = :id_kelas AND a.id_pengajar = :id_pengajar'
        );
        $attStmt->execute([
            ':id_kelas'    => $idKelas,
            ':id_pengajar' => $idPengajar,
        ]);
        foreach ($attStmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $attMap[(int) $row['id_siswa']][(int) $row['id_absensi']] = $row['status'];
        }
    }

    $safeName = preg_replace('/[^A-Za-z0-9_\-]/', '_', (string) $kelas['nama_kelas']);
    $filename = 'Rekap_Absensi_' . $safeName . '_' . date('Ymd') . '.csv';

    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Cache-Control: no-store');

    $out = fopen('php://output', 'w');
    // UTF-8 BOM agar Microsoft Excel membaca karakter Indonesia dengan benar.
    fwrite($out, "\xEF\xBB\xBF");

    $headerRow = ['No', 'Kode Siswa', 'Nama Siswa'];
    foreach ($sessions as $s) {
        $headerRow[] = $s['tanggal'] . ' (' . $s['status'] . ')';
    }
    $headerRow = array_merge($headerRow, ['Total Hadir', 'Total Izin', 'Total Alpa', 'Persentase Hadir (%)']);
    fputcsv($out, $headerRow);

    $totalSesi = count($sessions);
    foreach ($students as $idx => $st) {
        $sid = (int) $st['id_siswa'];
        $hadir = 0;
        $izin = 0;
        $alpa = 0;

        $row = [$idx + 1, $st['kode_siswa'], $st['nama']];
        foreach ($sessions as $s) {
            $aid = (int) $s['id_absensi'];
            $status = $attMap[$sid][$aid] ?? ($s['status'] === 'tertutup' ? 'alpa' : 'belum_diisi');
            if ($status === 'hadir') $hadir++;
            elseif ($status === 'izin') $izin++;
            elseif ($status === 'alpa') $alpa++;
            $row[] = $status;
        }
        $pct = $totalSesi > 0 ? round(($hadir / $totalSesi) * 100, 1) : 0;
        $row[] = $hadir;
        $row[] = $izin;
        $row[] = $alpa;
        $row[] = $pct . '%';
        fputcsv($out, $row);
    }

    fclose($out);
    exit;
} catch (Throwable $error) {
    initApi('GET');
    sendServerError($error, 'pengajar/absensi/export');
}
