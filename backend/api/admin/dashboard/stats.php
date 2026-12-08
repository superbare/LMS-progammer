<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/dashboard/stats.php
GUNA FILE   : Data ringkasan untuk dashboard admin (frontend/admin/dashboard.html):
              jumlah kelas, pengajar, dan siswa, serta beberapa kelas terbaru.
              Hanya role admin.
              Method : GET
              Response : { success, message, data: {
                  total_kelas    : jumlah baris tabel kelas,
                  total_pengajar : jumlah baris tabel pengajar,
                  total_siswa    : jumlah baris tabel siswa,
                  kelas_terbaru  : [ { id_kelas, nama_kelas, nama_tahun_ajaran, semester } ]
              } }
              kelas_terbaru diurutkan dari id_kelas terbesar (kelas yang paling akhir
              ditambahkan), karena tabel kelas tidak punya kolom tanggal dibuat.
              Jumlahnya diatur konstanta DASHBOARD_KELAS_TERBARU di bawah.
              Dipakai oleh: frontend/assets/js/admin-dashboard.js
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

// Jumlah kelas terbaru yang ditampilkan di tabel dashboard.
const DASHBOARD_KELAS_TERBARU = 5;

initApi('GET');

$session = requireRole('admin');

$database = new Database();
$db = $database->getConnection();

try {
    // Matrix statistik 3-role dalam satu query agregat.
    $countStatement = $db->query(
        "SELECT
            (SELECT COUNT(*) FROM kelas) AS total_kelas,
            (SELECT COUNT(*) FROM pengajar WHERE is_active = 1) AS total_pengajar,
            (SELECT COUNT(*) FROM siswa WHERE is_active = 1) AS total_siswa,
            (SELECT COUNT(*) FROM materi) AS total_materi,
            (SELECT COUNT(*) FROM tugas) AS total_tugas,
            (SELECT COUNT(*) FROM kuis) AS total_kuis,
            (SELECT COUNT(*) FROM absensi WHERE status = 'terbuka') AS absensi_terbuka,
            (
                (SELECT COUNT(*) FROM siswa WHERE is_active = 0) +
                (SELECT COUNT(*) FROM pengajar WHERE is_active = 0) +
                (SELECT COUNT(*) FROM admin WHERE is_active = 0)
            ) AS akun_nonaktif"
    );
    $counts = $countStatement->fetch(PDO::FETCH_ASSOC);

    // LIMIT memakai konstanta bertipe integer, bukan input pengguna.
    $latestStatement = $db->query(
        'SELECT k.id_kelas, k.nama_kelas, ta.nama_tahun_ajaran, k.semester
         FROM kelas k
         LEFT JOIN tahun_ajaran ta ON ta.id_tahun_ajaran = k.id_tahun_ajaran
         ORDER BY k.id_kelas DESC
         LIMIT ' . (int) DASHBOARD_KELAS_TERBARU
    );

    $latest = [];
    foreach ($latestStatement->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $latest[] = [
            'id_kelas'          => (int) $row['id_kelas'],
            'nama_kelas'        => $row['nama_kelas'],
            'nama_tahun_ajaran' => $row['nama_tahun_ajaran'],
            'semester'          => $row['semester'],
        ];
    }

    sendSuccess('Ringkasan dashboard berhasil diambil.', [
        'total_kelas'     => (int) $counts['total_kelas'],
        'total_pengajar'  => (int) $counts['total_pengajar'],
        'total_siswa'     => (int) $counts['total_siswa'],
        'total_materi'    => (int) $counts['total_materi'],
        'total_tugas'     => (int) $counts['total_tugas'],
        'total_kuis'      => (int) $counts['total_kuis'],
        'absensi_terbuka' => (int) $counts['absensi_terbuka'],
        'akun_nonaktif'   => (int) $counts['akun_nonaktif'],
        'kelas_terbaru'   => $latest,
    ]);
} catch (Throwable $error) {
    sendServerError($error, 'admin/dashboard/stats');
}