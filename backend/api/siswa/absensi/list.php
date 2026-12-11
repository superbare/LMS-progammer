<?php
/*
================================================================================
LOKASI FILE : backend/api/siswa/absensi/list.php
GUNA FILE   : Daftar sesi absensi pada satu kelas yang diikuti siswa, lengkap dengan
              status kehadiran siswa itu sendiri. Dipakai tab Absensi di halaman kelas
              siswa (frontend/siswa/kelas-detail.html), sehingga siswa tidak perlu
              mengetik ID absensi secara manual.
              Method : GET
              Query  : ?id_kelas=1 (wajib)
              Role   : siswa (hanya kelas yang ia ikuti)
              Respons: data = [ { id_absensi, tanggal, waktu_buka, waktu_tutup, status, mode,
                                  belum_dimulai, status_kehadiran, waktu_absen,
                                  catatan_siswa } ]
              - status           : 'terbuka' atau 'tertutup' (status sesi)
              - mode             : 'siswa' (siswa mengisi sendiri) atau 'manual' (diisi
                                   pengajar; tombol absen tidak perlu ditampilkan)
              - belum_dimulai    : true bila waktu_buka masih di masa depan
              - status_kehadiran : 'hadir', 'izin', atau 'alpa'; null bila belum dicatat
              - catatan_siswa    : alasan izin yang ditulis siswa itu sendiri
              catatan_pengajar sengaja TIDAK dikirim ke siswa (catatan internal pengajar).
              Mengisi kehadiran tetap lewat POST kehadiran/hadir.php.
              Perubahan: menambah mode dan catatan_siswa ke respons.
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';
require_once __DIR__ . '/../../../functions/absensi.php';

initApi('GET');

$session = requireRole('siswa');
$idSiswa = (int) $session['id'];

$rawIdKelas = $_GET['id_kelas'] ?? '';

$idKelas = null;
if ($rawIdKelas !== '') {
    if (!is_string($rawIdKelas) || !ctype_digit($rawIdKelas) || (int) $rawIdKelas < 1) {
        sendError('ID kelas tidak valid.', 400);
    }
    $idKelas = (int) $rawIdKelas;
}

$database = new Database();
$db = $database->getConnection();

try {
    // Jika id_kelas diisi, pastikan siswa terdaftar di kelas ini.
    if ($idKelas !== null) {
        $checkStatement = $db->prepare(
            'SELECT id_kelas_siswa FROM kelas_siswa
             WHERE id_kelas = :id_kelas AND id_siswa = :id_siswa
             LIMIT 1'
        );
        $checkStatement->execute([
            ':id_kelas' => $idKelas,
            ':id_siswa' => $idSiswa,
        ]);

        if (!$checkStatement->fetch()) {
            sendError('Anda tidak terdaftar di kelas ini.', 403);
        }
    }

    // Sesi yang sudah lewat waktu_tutup otomatis menjadi 'tertutup'.
    closeExpiredAbsensi($db, $idKelas);

    $sql = 'SELECT a.id_absensi, a.id_kelas, k.nama_kelas, k.id_tahun_ajaran, ta.nama_tahun_ajaran, k.semester,
                   a.tanggal, a.waktu_buka, a.waktu_tutup, a.status, a.mode,
                   (a.waktu_buka > NOW()) AS belum_dimulai,
                   kh.status AS status_kehadiran, kh.waktu_absen, kh.catatan_siswa, kh.catatan_pengajar
              FROM absensi a
             INNER JOIN kelas k ON k.id_kelas = a.id_kelas
              LEFT JOIN tahun_ajaran ta ON ta.id_tahun_ajaran = k.id_tahun_ajaran
             INNER JOIN kelas_siswa ks ON ks.id_kelas = a.id_kelas AND ks.id_siswa = :id_siswa_ks
              LEFT JOIN kehadiran kh ON kh.id_absensi = a.id_absensi AND kh.id_siswa = :id_siswa_kh
             WHERE 1 = 1';
    $params = [
        ':id_siswa_ks' => $idSiswa,
        ':id_siswa_kh' => $idSiswa,
    ];

    if ($idKelas !== null) {
        $sql .= ' AND a.id_kelas = :id_kelas';
        $params[':id_kelas'] = $idKelas;
    }

    if (isset($_GET['id_tahun_ajaran']) && $_GET['id_tahun_ajaran'] !== '' && ctype_digit((string) $_GET['id_tahun_ajaran'])) {
        $sql .= ' AND k.id_tahun_ajaran = :id_tahun_ajaran';
        $params[':id_tahun_ajaran'] = (int) $_GET['id_tahun_ajaran'];
    }

    $sql .= " ORDER BY (a.status = 'terbuka' AND (a.waktu_buka IS NULL OR a.waktu_buka <= NOW()) AND (a.waktu_tutup IS NULL OR a.waktu_tutup >= NOW())) DESC, k.nama_kelas ASC, a.tanggal ASC, a.waktu_buka ASC, a.id_absensi ASC";

    $statement = $db->prepare($sql);
    $statement->execute($params);

    $sessions = [];
    foreach ($statement->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $sessions[] = [
            'id_absensi'        => (int) $row['id_absensi'],
            'id_kelas'          => (int) $row['id_kelas'],
            'nama_kelas'        => $row['nama_kelas'],
            'id_tahun_ajaran'   => $row['id_tahun_ajaran'] === null ? null : (int) $row['id_tahun_ajaran'],
            'nama_tahun_ajaran' => $row['nama_tahun_ajaran'],
            'semester'          => $row['semester'],
            'tanggal'           => $row['tanggal'],
            'waktu_buka'        => $row['waktu_buka'],
            'waktu_tutup'       => $row['waktu_tutup'],
            'status'            => $row['status'],
            'mode'              => $row['mode'],
            'belum_dimulai'     => (int) $row['belum_dimulai'] === 1,
            'status_kehadiran'  => $row['status_kehadiran'],
            'waktu_absen'       => $row['waktu_absen'],
            'catatan_siswa'     => $row['catatan_siswa'],
            'catatan_pengajar'  => $row['catatan_pengajar'],
        ];
    }

    sendSuccess('Daftar sesi absensi berhasil diambil.', $sessions);
} catch (Throwable $error) {
    sendServerError($error, 'siswa/absensi/list');
}