<?php

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

initApi('POST');
$session = requireRole('pengajar');
$idPengajar = (int) $session['id'];

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    $input = $_POST;
}

$idKelas = (int) ($input['id_kelas'] ?? 0);
$idSiswa = (int) ($input['id_siswa'] ?? 0);
$nilaiTugas = max(0, min(100, (float) ($input['nilai_tugas'] ?? 0)));
$nilaiKuis = max(0, min(100, (float) ($input['nilai_kuis'] ?? 0)));
$nilaiKeaktifan = max(0, min(100, (float) ($input['nilai_keaktifan'] ?? 0)));
$catatan = trim((string) ($input['catatan'] ?? ''));
$nilaiAkhir = isset($input['nilai_akhir']) && $input['nilai_akhir'] !== ''
    ? max(0, min(100, (float) $input['nilai_akhir']))
    : round(($nilaiTugas * 0.35) + ($nilaiKuis * 0.45) + ($nilaiKeaktifan * 0.20), 2);

if ($idKelas <= 0 || $idSiswa <= 0) {
    sendError('id_kelas dan id_siswa wajib diisi.', 400);
}

$database = new Database();
$db = $database->getConnection();

try {
    $chk = $db->prepare("SELECT 1 FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar = :p");
    $chk->execute([':k' => $idKelas, ':p' => $idPengajar]);
    if (!$chk->fetchColumn()) {
        sendError('Anda tidak mengampu kelas ini.', 403);
    }

    $stmt = $db->prepare(
        "INSERT INTO rekapan_nilai (id_kelas, id_siswa, id_pengajar, nilai_tugas, nilai_kuis, nilai_keaktifan, nilai_akhir, catatan)
         VALUES (:k, :s, :p, :nt, :nk, :na, :nakhir, :cat)
         ON DUPLICATE KEY UPDATE
           id_pengajar = VALUES(id_pengajar),
           nilai_tugas = VALUES(nilai_tugas),
           nilai_kuis = VALUES(nilai_kuis),
           nilai_keaktifan = VALUES(nilai_keaktifan),
           nilai_akhir = VALUES(nilai_akhir),
           catatan = VALUES(catatan)"
    );
    $stmt->execute([
        ':k'      => $idKelas,
        ':s'      => $idSiswa,
        ':p'      => $idPengajar,
        ':nt'     => $nilaiTugas,
        ':nk'     => $nilaiKuis,
        ':na'     => $nilaiKeaktifan,
        ':nakhir' => $nilaiAkhir,
        ':cat'    => $catatan !== '' ? mb_substr($catatan, 0, 255) : null,
    ]);

    sendSuccess('Rekap nilai siswa berhasil disimpan.', [
        'nilai_akhir' => $nilaiAkhir,
    ]);
} catch (Throwable $e) {
    sendServerError($e, 'pengajar/rekapan_save');
}
