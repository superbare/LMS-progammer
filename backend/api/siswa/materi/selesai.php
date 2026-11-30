<?php
/*
================================================================================
LOKASI FILE : backend/api/siswa/materi/selesai.php
GUNA FILE   : Menandai materi sudah dipelajari oleh siswa yang login.
              Method : POST
              Body   : { "id_materi": 1, "selesai": true }
              Role   : siswa
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('POST');

$session = requireRole('siswa');
$idSiswa = (int) $session['id'];

$body = readJsonBody();
$idMateri = filter_var($body['id_materi'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

if ($idMateri === false || $idMateri === null) {
    sendError('ID materi tidak valid.', 400);
}

$selesai = array_key_exists('selesai', $body) ? (bool) $body['selesai'] : true;

$database = new Database();
$db = $database->getConnection();

try {
    $cek = $db->prepare(
        'SELECT m.id_materi
           FROM materi m
          INNER JOIN kelas_siswa ks ON ks.id_kelas = m.id_kelas AND ks.id_siswa = :id_siswa
          WHERE m.id_materi = :id_materi
          LIMIT 1'
    );
    $cek->execute([
        ':id_siswa'  => $idSiswa,
        ':id_materi' => $idMateri,
    ]);

    if (!$cek->fetch()) {
        sendError('Materi tidak ditemukan atau Anda tidak terdaftar di kelas ini.', 404);
    }

    if ($selesai) {
        $stmt = $db->prepare(
            'INSERT IGNORE INTO materi_selesai (id_materi, id_siswa, waktu_selesai)
             VALUES (:id_materi, :id_siswa, NOW())'
        );
        $stmt->execute([
            ':id_materi' => $idMateri,
            ':id_siswa'  => $idSiswa,
        ]);
        sendSuccess('Materi ditandai sudah dipelajari.', ['id_materi' => (int) $idMateri, 'sudah_dipelajari' => true]);
    } else {
        $stmt = $db->prepare(
            'DELETE FROM materi_selesai WHERE id_materi = :id_materi AND id_siswa = :id_siswa'
        );
        $stmt->execute([
            ':id_materi' => $idMateri,
            ':id_siswa'  => $idSiswa,
        ]);
        sendSuccess('Status belajar materi diperbarui.', ['id_materi' => (int) $idMateri, 'sudah_dipelajari' => false]);
    }
} catch (Throwable $error) {
    sendServerError($error, 'siswa/materi/selesai');
}
