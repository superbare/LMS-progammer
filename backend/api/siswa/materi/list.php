<?php
/*
================================================================================
LOKASI FILE : backend/api/siswa/materi/list.php
GUNA FILE   : Daftar materi dari kelas yang diikuti siswa.
              Method : GET
              Query  : ?id_kelas=1 (opsional — filter satu kelas)
              Role   : siswa
              Hanya materi kelas yang terdaftar di kelas_siswa.
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('GET');

$session = requireRole('siswa');
$idSiswa = (int) $session['id'];

$idKelas = null;
if (isset($_GET['id_kelas']) && $_GET['id_kelas'] !== '') {
    if (!is_numeric($_GET['id_kelas']) || (int) $_GET['id_kelas'] < 1) {
        sendError('ID kelas tidak valid.', 400);
    }
    $idKelas = (int) $_GET['id_kelas'];
}

$database = new Database();
$db = $database->getConnection();

try {
    // Jika filter kelas, pastikan siswa anggota kelas tersebut
    if ($idKelas !== null) {
        $cek = $db->prepare(
            'SELECT id_kelas_siswa FROM kelas_siswa
             WHERE id_kelas = :id_kelas AND id_siswa = :id_siswa LIMIT 1'
        );
        $cek->execute([
            ':id_kelas' => $idKelas,
            ':id_siswa' => $idSiswa,
        ]);
        if (!$cek->fetch()) {
            sendError('Anda tidak terdaftar di kelas ini.', 403);
        }
    }

    $sql = "SELECT
                m.id_materi,
                m.id_kelas,
                k.nama_kelas,
                k.id_tahun_ajaran,
                ta.nama_tahun_ajaran,
                k.semester,
                m.judul,
                m.deskripsi,
                m.pertemuan,
                m.tipe,
                m.file,
                m.link,
                m.waktu_upload,
                (ms.id_materi_selesai IS NOT NULL) AS sudah_dipelajari
            FROM materi m
            INNER JOIN kelas k ON k.id_kelas = m.id_kelas
            LEFT JOIN tahun_ajaran ta ON ta.id_tahun_ajaran = k.id_tahun_ajaran
            INNER JOIN kelas_siswa ks ON ks.id_kelas = m.id_kelas
            LEFT JOIN materi_selesai ms ON ms.id_materi = m.id_materi AND ms.id_siswa = :id_siswa_ms
            WHERE ks.id_siswa = :id_siswa";

    $params = [
        ':id_siswa'    => $idSiswa,
        ':id_siswa_ms' => $idSiswa,
    ];

    if ($idKelas !== null) {
        $sql .= ' AND m.id_kelas = :id_kelas';
        $params[':id_kelas'] = $idKelas;
    }

    if (isset($_GET['id_tahun_ajaran']) && $_GET['id_tahun_ajaran'] !== '' && ctype_digit((string) $_GET['id_tahun_ajaran'])) {
        $sql .= ' AND k.id_tahun_ajaran = :id_tahun_ajaran';
        $params[':id_tahun_ajaran'] = (int) $_GET['id_tahun_ajaran'];
    }

    $rawKeyword = isset($_GET['q']) && is_string($_GET['q']) ? trim($_GET['q']) : '';
    if (mb_strlen($rawKeyword, 'UTF-8') > 100) {
        sendError('Kata kunci pencarian maksimal 100 karakter.', 400);
    }
    if ($rawKeyword !== '') {
        $escapedKeyword = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $rawKeyword);
        $like = '%' . $escapedKeyword . '%';
        $sql .= ' AND (m.judul LIKE :kw1 OR m.deskripsi LIKE :kw2)';
        $params[':kw1'] = $like;
        $params[':kw2'] = $like;
    }

    $sql .= ' ORDER BY COALESCE(m.pertemuan, 999) ASC, m.waktu_upload ASC, m.id_materi ASC';

    $statement = $db->prepare($sql);
    $statement->execute($params);

    $list = [];
    foreach ($statement->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $list[] = [
            'id_materi'         => (int) $row['id_materi'],
            'id_kelas'          => (int) $row['id_kelas'],
            'nama_kelas'        => $row['nama_kelas'],
            'id_tahun_ajaran'   => $row['id_tahun_ajaran'] === null ? null : (int) $row['id_tahun_ajaran'],
            'nama_tahun_ajaran' => $row['nama_tahun_ajaran'],
            'semester'          => $row['semester'],
            'judul'             => $row['judul'],
            'deskripsi'         => $row['deskripsi'],
            'pertemuan'         => $row['pertemuan'] === null ? null : (int) $row['pertemuan'],
            'tipe'              => $row['tipe'],
            'file'              => $row['file'],
            'link'              => $row['link'],
            'waktu_upload'      => $row['waktu_upload'],
            'sudah_dipelajari'  => (int) $row['sudah_dipelajari'] === 1,
        ];
    }

    sendSuccess('Daftar materi berhasil diambil.', $list);
} catch (Throwable $error) {
    sendServerError($error, 'siswa/materi/list');
}