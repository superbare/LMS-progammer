<?php
/*
================================================================================
LOKASI FILE : backend/api/siswa/report.php
GUNA FILE   : Rekap capaian belajar siswa per tahun ajaran dan semester.
              Method : GET
              Query  : ?id_tahun_ajaran=4&semester=ganjil (opsional; id_tahun_ajaran=all untuk semua)
              Role   : siswa
================================================================================
*/

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/app.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';
require_once __DIR__ . '/../../functions/kuis.php';
require_once __DIR__ . '/../../functions/absensi.php';
require_once __DIR__ . '/../../functions/tahun_ajaran.php';

initApi('GET');

$session = requireRole('siswa');
$idSiswa = (int) $session['id'];

$database = new Database();
$db = $database->getConnection();

const REPORT_KKM_SMA = APP_KKM_SMA;

function getKetuntasanInfo(?float $nilai): array
{
    if ($nilai === null) {
        return ['label' => 'Belum Dinilai', 'variant' => 'neutral'];
    }
    if ($nilai >= 88) {
        return ['label' => 'Tuntas (Sangat Baik)', 'variant' => 'excellent'];
    }
    if ($nilai >= 80) {
        return ['label' => 'Tuntas (Baik)', 'variant' => 'good'];
    }
    if ($nilai >= REPORT_KKM_SMA) {
        return ['label' => 'Tuntas (Mendekati KKM)', 'variant' => 'pass'];
    }
    return ['label' => 'Perlu Perbaikan (< KKM)', 'variant' => 'remedial'];
}

try {
    closeExpiredAbsensi($db);

    $rawTa = $_GET['id_tahun_ajaran'] ?? '';
    $filterSemester = normalizeSemester($_GET['semester'] ?? null);
    $filterTa = null;

    if ($rawTa === 'all') {
        $filterTa = null;
    } elseif ($rawTa !== '') {
        $parsed = parseTahunAjaranId($rawTa);
        if ($parsed === null) {
            sendError('ID tahun ajaran tidak valid.', 400);
        }
        $filterTa = $parsed;
    } else {
        // Default: tahun ajaran aktif, atau yang terbaru bila belum ada yang aktif
        $taStmt = $db->query(
            "SELECT id_tahun_ajaran FROM tahun_ajaran
             ORDER BY (status = 'aktif') DESC, tanggal_mulai DESC LIMIT 1"
        );
        $activeTa = $taStmt->fetchColumn();
        if ($activeTa !== false) {
            $filterTa = (int) $activeTa;
        }
    }

    // 1. Ambil daftar kelas yang diikuti siswa sesuai filter
    $conditions = ['ks.id_siswa = :id_siswa'];
    $params = [':id_siswa' => $idSiswa];

    if ($filterTa !== null) {
        $conditions[] = 'k.id_tahun_ajaran = :id_tahun_ajaran';
        $params[':id_tahun_ajaran'] = $filterTa;
    }
    if ($filterSemester !== null) {
        $conditions[] = 'k.semester = :semester';
        $params[':semester'] = $filterSemester;
    }

    $kelasStmt = $db->prepare(
        "SELECT k.id_kelas, k.nama_kelas, k.id_tahun_ajaran, ta.nama_tahun_ajaran, k.semester
           FROM kelas k
          INNER JOIN kelas_siswa ks ON ks.id_kelas = k.id_kelas
           LEFT JOIN tahun_ajaran ta ON ta.id_tahun_ajaran = k.id_tahun_ajaran
          WHERE " . implode(' AND ', $conditions) . "
          ORDER BY k.nama_kelas ASC"
    );
    $kelasStmt->execute($params);
    $kelasList = $kelasStmt->fetchAll(PDO::FETCH_ASSOC);

    $kelasMap = [];
    $kelasIds = [];
    foreach ($kelasList as $kr) {
        $kid = (int) $kr['id_kelas'];
        $kelasIds[] = $kid;
        $kelasMap[$kid] = [
            'id_kelas'          => $kid,
            'nama_kelas'        => $kr['nama_kelas'],
            'id_tahun_ajaran'   => $kr['id_tahun_ajaran'] === null ? null : (int) $kr['id_tahun_ajaran'],
            'nama_tahun_ajaran' => $kr['nama_tahun_ajaran'],
            'semester'          => $kr['semester'],
            'quiz_scores'       => [],
            'kuis_total'        => 0,
            'kuis_selesai'      => 0,
            'tugas_total'       => 0,
            'tugas_selesai'     => 0,
            'hadir'             => 0,
            'absensi_total'     => 0,
        ];
    }

    $tugasTotal = 0;
    $tugasSelesai = 0;
    $kuisTotal = 0;
    $kuisSelesai = 0;
    $hadirTotal = 0;
    $absenTotal = 0;
    $tindakLanjut = [];

    if (count($kelasIds) > 0) {
        $placeholders = implode(',', array_fill(0, count($kelasIds), '?'));

        // 2. Agregasi Tugas & Pengumpulan
        $tugasSql = "SELECT t.id_tugas, t.id_kelas, k.nama_kelas, t.judul, t.deadline, t.status,
                            (t.waktu_mulai IS NULL OR t.waktu_mulai <= NOW()) AS sudah_mulai,
                            (t.deadline >= NOW()) AS belum_deadline,
                            pt.id_pengumpulan
                       FROM tugas t
                      INNER JOIN kelas k ON k.id_kelas = t.id_kelas
                       LEFT JOIN pengumpulan_tugas pt ON pt.id_tugas = t.id_tugas AND pt.id_siswa = ?
                      WHERE t.id_kelas IN ($placeholders)
                      ORDER BY t.deadline ASC";
        $tStmt = $db->prepare($tugasSql);
        $tStmt->execute(array_merge([$idSiswa], $kelasIds));

        foreach ($tStmt->fetchAll(PDO::FETCH_ASSOC) as $tr) {
            $kid = (int) $tr['id_kelas'];
            $kelasMap[$kid]['tugas_total']++;
            $tugasTotal++;

            if (!empty($tr['id_pengumpulan'])) {
                $kelasMap[$kid]['tugas_selesai']++;
                $tugasSelesai++;
            } elseif ($tr['status'] === 'terbuka' && (int) $tr['sudah_mulai'] === 1 && (int) $tr['belum_deadline'] === 1) {
                $tindakLanjut[] = [
                    'jenis'      => 'tugas',
                    'id'         => (int) $tr['id_tugas'],
                    'id_kelas'   => $kid,
                    'judul'      => $tr['judul'],
                    'nama_kelas' => $tr['nama_kelas'],
                    'status'     => 'Belum dikumpulkan',
                    'batas_waktu'=> $tr['deadline'],
                    'url'        => 'tugas-detail.html?id_tugas=' . (int) $tr['id_tugas'] . '&id_kelas=' . $kid,
                ];
            }
        }

        // 3. Agregasi Kuis (menggunakan helper standar LMS)
        $allKuis = fetchKuisForStudent($db, $idSiswa);
        foreach ($allKuis as $q) {
            $kid = (int) $q['id_kelas'];
            if (!isset($kelasMap[$kid])) {
                continue;
            }
            $kelasMap[$kid]['kuis_total']++;
            $kuisTotal++;

            if (in_array($q['status_pengerjaan'], ['selesai', 'menunggu_penilaian'], true)) {
                $kelasMap[$kid]['kuis_selesai']++;
                $kuisSelesai++;

                if ($q['status_pengerjaan'] === 'selesai' && $q['nilai_total'] !== null) {
                    $totalPoin = (float) $q['total_poin'];
                    $scaled = $totalPoin > 0 ? (((float) $q['nilai_total'] / $totalPoin) * 100.0) : (float) $q['nilai_total'];
                    $kelasMap[$kid]['quiz_scores'][] = round($scaled, 1);
                }
            } elseif ($q['ketersediaan'] === 'dibuka' && in_array($q['status_pengerjaan'], ['belum_dikerjakan', 'sedang_dikerjakan'], true)) {
                $tindakLanjut[] = [
                    'jenis'      => 'kuis',
                    'id'         => (int) $q['id_kuis'],
                    'id_kelas'   => $kid,
                    'judul'      => $q['judul'],
                    'nama_kelas' => $q['nama_kelas'],
                    'status'     => $q['status_pengerjaan'] === 'sedang_dikerjakan' ? 'Sedang dikerjakan' : 'Belum dikerjakan',
                    'batas_waktu'=> $q['waktu_selesai'],
                    'url'        => 'kuis-detail.html?id_kuis=' . (int) $q['id_kuis'] . '&id_kelas=' . $kid,
                ];
            }
        }

        // 4. Agregasi Absensi & Kehadiran (hanya sesi yang sudah diisi siswa atau sudah ditutup)
        $absenSql = "SELECT a.id_absensi, a.id_kelas, a.status AS status_sesi, kh.status AS status_hadir
                       FROM absensi a
                       LEFT JOIN kehadiran kh ON kh.id_absensi = a.id_absensi AND kh.id_siswa = ?
                      WHERE a.id_kelas IN ($placeholders)
                        AND (kh.id_kehadiran IS NOT NULL OR a.status = 'tertutup')";
        $aStmt = $db->prepare($absenSql);
        $aStmt->execute(array_merge([$idSiswa], $kelasIds));

        foreach ($aStmt->fetchAll(PDO::FETCH_ASSOC) as $ar) {
            $kid = (int) $ar['id_kelas'];
            $kelasMap[$kid]['absensi_total']++;
            $absenTotal++;

            if ($ar['status_hadir'] === 'hadir') {
                $kelasMap[$kid]['hadir']++;
                $hadirTotal++;
            }
        }
    }

    // 5. Susun capaian per mata pelajaran + rata-rata keseluruhan
    $capaianMapel = [];
    $allSubjectAverages = [];

    foreach ($kelasMap as $item) {
        $nilaiAkhir = null;
        if (count($item['quiz_scores']) > 0) {
            $nilaiAkhir = (int) round(array_sum($item['quiz_scores']) / count($item['quiz_scores']));
        }
        // Gunakan rekapan_nilai dari Pengajar sebagai single source of truth jika tersedia
        $rkStmt = $db->prepare(
            "SELECT nilai_tugas, nilai_kuis, nilai_keaktifan, nilai_akhir, catatan
               FROM rekapan_nilai
              WHERE id_kelas = :k AND id_siswa = :s
              LIMIT 1"
        );
        $rkStmt->execute([':k' => (int) $item['id_kelas'], ':s' => $idSiswa]);
        $rkRow = $rkStmt->fetch(PDO::FETCH_ASSOC);
        if ($rkRow && $rkRow['nilai_akhir'] !== null) {
            $nilaiAkhir = (int) round((float) $rkRow['nilai_akhir']);
        }
        if ($nilaiAkhir !== null) {
            $allSubjectAverages[] = $nilaiAkhir;
        }
        $ketuntasan = getKetuntasanInfo($nilaiAkhir !== null ? (float) $nilaiAkhir : null);

        $capaianMapel[] = [
            'id_kelas'          => $item['id_kelas'],
            'nama_kelas'        => $item['nama_kelas'],
            'nama_tahun_ajaran' => $item['nama_tahun_ajaran'],
            'semester'          => $item['semester'],
            'kkm'               => REPORT_KKM_SMA,
            'nilai'             => $nilaiAkhir,
            'nilai_tugas'       => $rkRow && $rkRow['nilai_tugas'] !== null ? (float) $rkRow['nilai_tugas'] : null,
            'nilai_kuis'        => $rkRow && $rkRow['nilai_kuis'] !== null ? (float) $rkRow['nilai_kuis'] : null,
            'nilai_keaktifan'   => $rkRow && $rkRow['nilai_keaktifan'] !== null ? (float) $rkRow['nilai_keaktifan'] : null,
            'catatan'           => $rkRow ? $rkRow['catatan'] : null,
            'status_ketuntasan' => $ketuntasan['label'],
            'variant'           => $ketuntasan['variant'],
            'tugas_selesai'     => $item['tugas_selesai'],
            'tugas_total'       => $item['tugas_total'],
            'kuis_selesai'      => $item['kuis_selesai'],
            'kuis_total'        => $item['kuis_total'],
            'kehadiran_hadir'   => $item['hadir'],
            'kehadiran_total'   => $item['absensi_total'],
        ];
    }

    $rataRata = count($allSubjectAverages) > 0
        ? (int) round(array_sum($allSubjectAverages) / count($allSubjectAverages))
        : 0;
    $kehadiranPersen = $absenTotal > 0 ? (int) round(($hadirTotal / $absenTotal) * 100) : 0;

    sendSuccess('Rekap capaian belajar berhasil diambil.', [
        'filter' => [
            'id_tahun_ajaran' => $filterTa,
            'semester'        => $filterSemester,
        ],
        'ringkasan' => [
            'rata_rata_nilai'  => $rataRata,
            'tugas_selesai'    => $tugasSelesai,
            'tugas_total'      => $tugasTotal,
            'kehadiran_hadir'  => $hadirTotal,
            'kehadiran_total'  => $absenTotal,
            'kehadiran_persen' => $kehadiranPersen,
            'kuis_selesai'     => $kuisSelesai,
            'kuis_total'       => $kuisTotal,
        ],
        'capaian_mapel'  => $capaianMapel,
        'tindak_lanjut'  => array_slice($tindakLanjut, 0, 8),
    ]);
} catch (Throwable $error) {
    sendServerError($error, 'siswa/report');
}
