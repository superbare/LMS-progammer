<?php
/*
================================================================================
LOKASI FILE : backend/api/siswa/dashboard/stats.php
GUNA FILE   : Angka pada kartu statistik dashboard siswa (frontend/siswa/dashboard.html).
              Hanya role siswa, dan hanya data dari kelas yang ia ikuti.
              Method : GET
              Response : { success, message, data: {
                  kuis_berlangsung    : kuis yang sedang dibuka dan BELUM selesai dikerjakan
                                        siswa (belum dikerjakan atau sedang dikerjakan),
                  total_materi        : jumlah semua materi di kelas siswa,
                  tugas_berlangsung   : tugas yang sedang dibuka (status terbuka, waktu mulai
                                        sudah tiba, deadline belum lewat) dan BELUM dikumpulkan,
                  absensi_berlangsung : sesi absensi mode 'siswa' yang sedang terbuka
                                        (sudah dimulai, belum lewat waktu tutup) dan BELUM
                                        diisi siswa
              } }
              Kuis, tugas, dan absensi memang berkurang setelah siswa mengerjakan atau
              mengisinya. Sesi absensi mode 'manual' tidak dihitung karena siswa tidak
              bisa mengisinya sendiri.
              Kuis memakai fetchKuisForStudent() (functions/kuis.php) agar aturan "dibuka"
              sama persis dengan halaman kuis siswa.
              Syarat: migrasi 015 (kolom absensi.mode) sudah dijalankan.
              Dipakai oleh: frontend/assets/js/siswa-dashboard.js
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';
require_once __DIR__ . '/../../../functions/kuis.php';

initApi('GET');

$session = requireRole('siswa');
$idSiswa = (int) $session['id'];

$database = new Database();
$db = $database->getConnection();

try {
    // Kuis: yang sedang dibuka dan belum selesai (belum dikerjakan atau sedang dikerjakan).
    $kuisCount = 0;
    foreach (fetchKuisForStudent($db, $idSiswa) as $kuis) {
        if (
            $kuis['ketersediaan'] === 'dibuka'
            && in_array($kuis['status_pengerjaan'], ['belum_dikerjakan', 'sedang_dikerjakan'], true)
        ) {
            $kuisCount++;
        }
    }

    // Prepared statement native tidak boleh memakai nama parameter yang sama dua kali,
    // jadi tugas memakai dua nama parameter berbeda.

    $statement = $db->prepare(
        "SELECT COUNT(*)
        FROM materi m
        WHERE m.id_kelas IN (SELECT ks.id_kelas FROM kelas_siswa ks WHERE ks.id_siswa = :id_siswa)"
    );
    $statement->execute([
        ':id_siswa' => $idSiswa,
    ]);
    $materiCount = (int) $statement->fetchColumn();

    $statement = $db->prepare(
        "SELECT COUNT(*)
        FROM tugas t
        WHERE t.id_kelas IN (SELECT ks.id_kelas FROM kelas_siswa ks WHERE ks.id_siswa = :id_siswa_kelas)
          AND t.status = 'terbuka'
          AND (t.waktu_mulai IS NULL OR t.waktu_mulai <= NOW())
          AND t.deadline >= NOW()
          AND NOT EXISTS (
              SELECT 1 FROM pengumpulan_tugas pt
              WHERE pt.id_tugas = t.id_tugas AND pt.id_siswa = :id_siswa_kumpul
          )"
    );
    $statement->execute([
        ':id_siswa_kelas' => $idSiswa,
        ':id_siswa_kumpul' => $idSiswa,
    ]);
    $tugasCount = (int) $statement->fetchColumn();

    $statement = $db->prepare(
        "SELECT COUNT(*)
        FROM absensi a
        INNER JOIN kelas_siswa ks ON ks.id_kelas = a.id_kelas AND ks.id_siswa = :id_siswa
        LEFT JOIN kehadiran kh ON kh.id_absensi = a.id_absensi AND kh.id_siswa = ks.id_siswa
        WHERE a.status = 'terbuka'
          AND a.mode = 'siswa'
          AND a.waktu_buka <= NOW()
          AND (a.waktu_tutup IS NULL OR a.waktu_tutup > NOW())
          AND kh.id_siswa IS NULL"
    );
    $statement->execute([
        ':id_siswa' => $idSiswa,
    ]);
    $absensiCount = (int) $statement->fetchColumn();

    sendSuccess('Ringkasan dashboard siswa berhasil diambil.', [
        'kuis_berlangsung'    => $kuisCount,
        'total_materi'        => $materiCount,
        'tugas_berlangsung'   => $tugasCount,
        'absensi_berlangsung' => $absensiCount,
    ]);
} catch (Throwable $error) {
    sendServerError($error, 'siswa/dashboard/stats');
}