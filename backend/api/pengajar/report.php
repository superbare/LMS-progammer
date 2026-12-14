<?php
/*
================================================================================
LOKASI FILE : backend/api/pengajar/report.php
GUNA FILE   : Rekap Capaian Nilai & Kehadiran Siswa per Kelas untuk Pengajar.
              Method : GET
              Query  : ?id_kelas=1 (opsional; default kelas pertama yang diampu)
              Role   : pengajar
================================================================================
*/

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/app.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

initApi('GET');

$session = requireRole('pengajar');
$idPengajar = (int) $session['id'];

$rawIdKelas = $_GET['id_kelas'] ?? '';
$idKelas = null;
if ($rawIdKelas !== '' && $rawIdKelas !== null) {
    if (!ctype_digit((string) $rawIdKelas) || (int) $rawIdKelas < 1) {
        sendError('ID kelas tidak valid.', 400);
    }
    $idKelas = (int) $rawIdKelas;
}

$database = new Database();
$db = $database->getConnection();

try {
    // Ambil seluruh kelas yang diampu pengajar ini
    $kelasStmt = $db->prepare(
        'SELECT k.id_kelas, k.nama_kelas, ta.nama_tahun_ajaran, k.semester
           FROM kelas k
           INNER JOIN kelas_pengajar kp ON kp.id_kelas = k.id_kelas AND kp.id_pengajar = :p
           LEFT JOIN tahun_ajaran ta ON ta.id_tahun_ajaran = k.id_tahun_ajaran
          ORDER BY k.nama_kelas ASC'
    );
    $kelasStmt->execute([':p' => $idPengajar]);
    $kelasList = $kelasStmt->fetchAll(PDO::FETCH_ASSOC);

    if (empty($kelasList)) {
        sendSuccess('Belum ada kelas yang diampu.', [
            'kelas' => null,
            'ringkasan' => ['jumlah_siswa' => 0, 'rata_rata_kelas' => 0, 'tuntas' => 0, 'belum_tuntas' => 0],
            'siswa' => [],
        ]);
    }

    $selectedKelas = null;
    if ($idKelas !== null) {
        foreach ($kelasList as $kl) {
            if ((int) $kl['id_kelas'] === $idKelas) {
                $selectedKelas = $kl;
                break;
            }
        }
        if ($selectedKelas === null) {
            sendError('Anda tidak mengajar di kelas ini.', 403);
        }
    } else {
        $selectedKelas = $kelasList[0];
        $idKelas = (int) $selectedKelas['id_kelas'];
    }

    // Total tugas, kuis terbit, dan sesi absensi di kelas ini
    $cntTugas = (int) $db->query("SELECT COUNT(*) FROM tugas WHERE id_kelas = {$idKelas}")->fetchColumn();
    $cntKuis  = (int) $db->query("SELECT COUNT(*) FROM kuis WHERE id_kelas = {$idKelas} AND status = 'terbit'")->fetchColumn();
    $cntAbsen = (int) $db->query("SELECT COUNT(*) FROM absensi WHERE id_kelas = {$idKelas}")->fetchColumn();

    // Ambil seluruh siswa aktif di kelas ini beserta rekap tugas, kuis, absensi & rekapan_nilai
    $stmtSiswa = $db->prepare(
        "SELECT
            s.id_siswa,
            s.kode_siswa,
            s.nama,
            (SELECT COUNT(*) FROM pengumpulan_tugas pt INNER JOIN tugas t ON t.id_tugas = pt.id_tugas WHERE t.id_kelas = :k1 AND pt.id_siswa = s.id_siswa) AS tugas_dikumpul,
            (SELECT COUNT(*) FROM percobaan_kuis pk INNER JOIN kuis ku ON ku.id_kuis = pk.id_kuis WHERE ku.id_kelas = :k2 AND pk.id_siswa = s.id_siswa AND pk.status = 'selesai') AS kuis_selesai,
            (SELECT ROUND(AVG(pk.nilai_total), 1) FROM percobaan_kuis pk INNER JOIN kuis ku ON ku.id_kuis = pk.id_kuis WHERE ku.id_kelas = :k3 AND pk.id_siswa = s.id_siswa AND pk.status = 'selesai' AND pk.nilai_total IS NOT NULL) AS rata_kuis,
            (SELECT COUNT(*) FROM kehadiran kh INNER JOIN absensi a ON a.id_absensi = kh.id_absensi WHERE a.id_kelas = :k4 AND kh.id_siswa = s.id_siswa AND kh.status = 'hadir') AS jumlah_hadir,
            rn.nilai_tugas AS rek_tugas,
            rn.nilai_kuis AS rek_kuis,
            rn.nilai_keaktifan AS rek_keaktifan,
            rn.nilai_akhir AS rek_akhir,
            rn.catatan AS rek_catatan
         FROM kelas_siswa ks
         INNER JOIN siswa s ON s.id_siswa = ks.id_siswa AND s.is_active = 1
         LEFT JOIN rekapan_nilai rn ON rn.id_kelas = ks.id_kelas AND rn.id_siswa = s.id_siswa
         WHERE ks.id_kelas = :k5
         ORDER BY s.nama ASC"
    );
    $stmtSiswa->execute([
        ':k1' => $idKelas,
        ':k2' => $idKelas,
        ':k3' => $idKelas,
        ':k4' => $idKelas,
        ':k5' => $idKelas,
    ]);

    $kkm = defined('APP_KKM_SMA') ? APP_KKM_SMA : 75;
    $rows = [];
    $sumNilai = 0.0;
    $countNilai = 0;
    $tuntas = 0;
    $belumTuntas = 0;

    foreach ($stmtSiswa->fetchAll(PDO::FETCH_ASSOC) as $r) {
        $rataKuis = $r['rata_kuis'] !== null ? (float) $r['rata_kuis'] : null;
        $rekAkhir = $r['rek_akhir'] !== null ? (float) $r['rek_akhir'] : null;
        $nilaiEfektif = $rekAkhir !== null ? round($rekAkhir, 1) : $rataKuis;
        $hadirPct = $cntAbsen > 0 ? round(((int) $r['jumlah_hadir'] / $cntAbsen) * 100) : 0;

        if ($nilaiEfektif !== null) {
            $sumNilai += $nilaiEfektif;
            $countNilai++;
            if ($nilaiEfektif >= $kkm) {
                $tuntas++;
                $status = 'Tuntas';
            } else {
                $belumTuntas++;
                $status = 'Perlu Remedial';
            }
        } else {
            $status = 'Belum Ada Nilai';
        }

        $rows[] = [
            'id_siswa'          => (int) $r['id_siswa'],
            'kode_siswa'        => $r['kode_siswa'],
            'nama'              => $r['nama'],
            'tugas_dikumpul'    => (int) $r['tugas_dikumpul'],
            'tugas_total'       => $cntTugas,
            'kuis_selesai'      => (int) $r['kuis_selesai'],
            'kuis_total'        => $cntKuis,
            'rata_nilai'        => $nilaiEfektif,
            'nilai_tugas'       => $r['rek_tugas'] !== null ? (float) $r['rek_tugas'] : null,
            'nilai_kuis'        => $r['rek_kuis'] !== null ? (float) $r['rek_kuis'] : $rataKuis,
            'nilai_keaktifan'   => $r['rek_keaktifan'] !== null ? (float) $r['rek_keaktifan'] : null,
            'catatan'           => $r['rek_catatan'],
            'kehadiran_persen'  => $hadirPct,
            'kkm'               => $kkm,
            'status_ketuntasan' => $status,
        ];
    }

    sendSuccess('Rekap capaian kelas berhasil diambil.', [
        'kelas' => [
            'id_kelas'          => (int) $selectedKelas['id_kelas'],
            'nama_kelas'        => $selectedKelas['nama_kelas'],
            'nama_tahun_ajaran' => $selectedKelas['nama_tahun_ajaran'],
            'semester'          => $selectedKelas['semester'],
        ],
        'ringkasan' => [
            'jumlah_siswa'    => count($rows),
            'rata_rata_kelas' => $countNilai > 0 ? round($sumNilai / $countNilai, 1) : 0,
            'tuntas'          => $tuntas,
            'belum_tuntas'    => $belumTuntas,
            'kkm'             => $kkm,
        ],
        'siswa' => $rows,
    ]);
} catch (Throwable $error) {
    sendServerError($error, 'pengajar/report');
}
