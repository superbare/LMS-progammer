<?php

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('GET, POST');
requireRole('admin');

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $idKelas = isset($_GET['id_kelas']) ? (int) $_GET['id_kelas'] : 0;
    if ($idKelas <= 0) {
        sendError('Parameter id_kelas wajib diisi.', 400);
    }

    $kStmt = $db->prepare("SELECT id_kelas, nama_kelas, tingkat_kelas, mata_pelajaran, semester FROM kelas WHERE id_kelas = :id LIMIT 1");
    $kStmt->execute([':id' => $idKelas]);
    $kelas = $kStmt->fetch(PDO::FETCH_ASSOC);
    if (!$kelas) {
        sendError('Kelas tidak ditemukan.', 404);
    }

    $pStmt = $db->prepare(
        "SELECT kp.id_kelas_pengajar, p.id_pengajar, p.kode_pengajar, p.nama, p.email
         FROM kelas_pengajar kp
         INNER JOIN pengajar p ON p.id_pengajar = kp.id_pengajar
         WHERE kp.id_kelas = :id AND p.is_active = 1
         ORDER BY p.nama ASC"
    );
    $pStmt->execute([':id' => $idKelas]);
    $pengajarList = $pStmt->fetchAll(PDO::FETCH_ASSOC);

    $sStmt = $db->prepare(
        "SELECT ks.id_kelas_siswa, s.id_siswa, s.kode_siswa, s.nama, s.email
         FROM kelas_siswa ks
         INNER JOIN siswa s ON s.id_siswa = ks.id_siswa
         WHERE ks.id_kelas = :id AND s.is_active = 1
         ORDER BY s.nama ASC"
    );
    $sStmt->execute([':id' => $idKelas]);
    $siswaList = $sStmt->fetchAll(PDO::FETCH_ASSOC);

    $availP = $db->query("SELECT id_pengajar, kode_pengajar, nama FROM pengajar WHERE is_active = 1 ORDER BY nama ASC")->fetchAll(PDO::FETCH_ASSOC);
    $availS = $db->query("SELECT id_siswa, kode_siswa, nama FROM siswa WHERE is_active = 1 ORDER BY nama ASC")->fetchAll(PDO::FETCH_ASSOC);

    sendSuccess('Data anggota kelas berhasil diambil.', [
        'kelas'              => $kelas,
        'pengajar'           => $pengajarList,
        'siswa'              => $siswaList,
        'available_pengajar' => $availP,
        'available_siswa'    => $availS,
    ]);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    $input = $_POST;
}

$action = trim((string) ($input['action'] ?? ''));
$idKelas = (int) ($input['id_kelas'] ?? 0);
if ($idKelas <= 0) {
    sendError('id_kelas wajib diisi.', 400);
}

try {
    if ($action === 'add_pengajar') {
        $idPengajar = (int) ($input['id_pengajar'] ?? 0);
        if ($idPengajar <= 0) sendError('Pilih pengajar.', 400);
        $chk = $db->prepare("SELECT 1 FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar = :p");
        $chk->execute([':k' => $idKelas, ':p' => $idPengajar]);
        if (!$chk->fetchColumn()) {
            $ins = $db->prepare("INSERT INTO kelas_pengajar (id_kelas, id_pengajar) VALUES (:k, :p)");
            $ins->execute([':k' => $idKelas, ':p' => $idPengajar]);
        }
        sendSuccess('Pengajar berhasil ditambahkan ke kelas.');
    } elseif ($action === 'remove_pengajar') {
        $idPengajar = (int) ($input['id_pengajar'] ?? 0);
        $del = $db->prepare("DELETE FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar = :p");
        $del->execute([':k' => $idKelas, ':p' => $idPengajar]);
        sendSuccess('Pengajar berhasil dikeluarkan dari kelas.');
    } elseif ($action === 'add_siswa') {
        $idSiswa = (int) ($input['id_siswa'] ?? 0);
        if ($idSiswa <= 0) sendError('Pilih siswa.', 400);
        $chk = $db->prepare("SELECT 1 FROM kelas_siswa WHERE id_kelas = :k AND id_siswa = :s");
        $chk->execute([':k' => $idKelas, ':s' => $idSiswa]);
        if (!$chk->fetchColumn()) {
            $ins = $db->prepare("INSERT INTO kelas_siswa (id_kelas, id_siswa) VALUES (:k, :s)");
            $ins->execute([':k' => $idKelas, ':s' => $idSiswa]);
        }
        sendSuccess('Siswa berhasil ditambahkan ke kelas.');
    } elseif ($action === 'remove_siswa') {
        $idSiswa = (int) ($input['id_siswa'] ?? 0);
        $del = $db->prepare("DELETE FROM kelas_siswa WHERE id_kelas = :k AND id_siswa = :s");
        $del->execute([':k' => $idKelas, ':s' => $idSiswa]);
        sendSuccess('Siswa berhasil dikeluarkan dari kelas.');
    } else {
        sendError('Aksi tidak dikenali.', 400);
    }
} catch (Throwable $e) {
    sendServerError($e, 'admin/kelas/members');
}
