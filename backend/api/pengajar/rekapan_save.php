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

$parseScore = static function ($raw, string $label): float {
    if ($raw === null || $raw === '' || is_bool($raw) || is_array($raw)) {
        sendError($label . ' wajib diisi berupa angka (0–100).', 400);
    }
    if (is_string($raw)) {
        $raw = str_replace(',', '.', trim($raw));
    }
    if (!is_numeric($raw)) {
        sendError($label . ' harus berupa angka (tidak boleh teks).', 400);
    }
    $val = (float) $raw;
    if ($val < 0 || $val > 100) {
        sendError($label . ' harus bernilai antara 0 sampai 100.', 400);
    }
    return round($val, 2);
};

$idKelas = (int) ($input['id_kelas'] ?? 0);
$idSiswa = (int) ($input['id_siswa'] ?? 0);
if ($idKelas <= 0 || $idSiswa <= 0) {
    sendError('id_kelas dan id_siswa wajib diisi.', 400);
}

$nilaiTugas = $parseScore($input['nilai_tugas'] ?? null, 'Nilai Tugas');
$nilaiKuis = $parseScore($input['nilai_kuis'] ?? null, 'Nilai Kuis');
$nilaiKeaktifan = $parseScore($input['nilai_keaktifan'] ?? null, 'Nilai Keaktifan');

$catatan = isset($input['catatan']) ? trim((string) $input['catatan']) : '';
if ($catatan !== '' && !preg_match('/\p{L}/u', $catatan)) {
    sendError('Keterangan/catatan wajib diisi berupa teks (tidak boleh hanya angka).', 400);
}

$nilaiAkhir = isset($input['nilai_akhir']) && $input['nilai_akhir'] !== ''
    ? $parseScore($input['nilai_akhir'], 'Nilai Akhir')
    : round(($nilaiTugas * 0.35) + ($nilaiKuis * 0.45) + ($nilaiKeaktifan * 0.20), 2);

$database = new Database();
$db = $database->getConnection();

try {
    $chk = $db->prepare("SELECT 1 FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar = :p");
    $chk->execute([':k' => $idKelas, ':p' => $idPengajar]);
    if (!$chk->fetchColumn()) {
        sendError('Anda tidak mengampu kelas ini.', 403);
    }

    $chkSiswa = $db->prepare("SELECT 1 FROM kelas_siswa WHERE id_kelas = :k AND id_siswa = :s");
    $chkSiswa->execute([':k' => $idKelas, ':s' => $idSiswa]);
    if (!$chkSiswa->fetchColumn()) {
        sendError('Siswa tidak terdaftar di kelas ini.', 400);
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
        'nilai_tugas'     => $nilaiTugas,
        'nilai_kuis'      => $nilaiKuis,
        'nilai_keaktifan' => $nilaiKeaktifan,
        'nilai_akhir'     => $nilaiAkhir,
        'catatan'         => $catatan !== '' ? mb_substr($catatan, 0, 255) : null,
    ]);
} catch (Throwable $e) {
    sendServerError($e, 'pengajar/rekapan_save');
}
