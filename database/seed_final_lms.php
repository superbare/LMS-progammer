<?php
/**
 * Seeder Final LMS:
 * - 1 Admin khusus (7700: Admin Sekolah)
 * - 3 Pengajar (4400: Ibu Nur [IPA], 4401: Ibu Nia [IPS], 4402: Pak Ito [Matematika])
 *   masing-masing mengampu 1 mata pelajaran untuk 3 kelas dengan 3 jenjang (Kelas 10, 11, 12)
 * - 3 Siswa (3300: Akbar, 3301: Budi Santoso, 3302: Citra Lestari)
 * - 4 Tahun Ajaran (Semester ini + 3 semester terakhir: Ganjil/Genap)
 * - Data Materi (teks/video/file), Tugas, Kuis, & Absensi terbuka untuk semua 3 guru.
 */

require_once __DIR__ . '/../backend/config/database.php';

$db = (new Database())->getConnection();
if (!$db) {
    fwrite(STDERR, "Gagal terhubung ke database lmsdb.\n");
    exit(1);
}
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

function ensureUser(PDO $db, string $table, string $idCol, string $kodeCol, string $kode, string $nama, string $pass, string $email): int {
    $chkEmail = $db->prepare("SELECT {$idCol}, {$kodeCol} FROM {$table} WHERE email = :e LIMIT 1");
    $chkEmail->execute([':e' => $email]);
    $holder = $chkEmail->fetch(PDO::FETCH_ASSOC);
    if ($holder && $holder[$kodeCol] !== $kode) {
        $db->prepare("UPDATE {$table} SET email = NULL WHERE {$idCol} = :id")->execute([':id' => (int) $holder[$idCol]]);
    }

    $stmt = $db->prepare("SELECT {$idCol} FROM {$table} WHERE {$kodeCol} = :k LIMIT 1");
    $stmt->execute([':k' => $kode]);
    $id = $stmt->fetchColumn();
    $hash = password_hash($pass, PASSWORD_BCRYPT);

    if ($id !== false) {
        $db->prepare("UPDATE {$table} SET nama = :n, password = :p, email = :e, is_active = 1, deleted_at = NULL WHERE {$idCol} = :id")
           ->execute([':n' => $nama, ':p' => $hash, ':e' => $email, ':id' => (int) $id]);
        return (int) $id;
    }

    $db->prepare("INSERT INTO {$table} ({$kodeCol}, nama, password, email, is_active, deleted_at) VALUES (:k, :n, :p, :e, 1, NULL)")
       ->execute([':k' => $kode, ':n' => $nama, ':p' => $hash, ':e' => $email]);
    return (int) $db->lastInsertId();
}

function ensureTA(PDO $db, string $nama, string $mulai, string $selesai, string $status): int {
    $stmt = $db->prepare('SELECT id_tahun_ajaran FROM tahun_ajaran WHERE nama_tahun_ajaran = :n LIMIT 1');
    $stmt->execute([':n' => $nama]);
    $id = $stmt->fetchColumn();
    if ($id !== false) {
        $db->prepare('UPDATE tahun_ajaran SET tanggal_mulai = :m, tanggal_selesai = :s, status = :st WHERE id_tahun_ajaran = :id')
           ->execute([':m' => $mulai, ':s' => $selesai, ':st' => $status, ':id' => (int) $id]);
        return (int) $id;
    }
    $db->prepare('INSERT INTO tahun_ajaran (nama_tahun_ajaran, tanggal_mulai, tanggal_selesai, status) VALUES (:n, :m, :s, :st)')
       ->execute([':n' => $nama, ':m' => $mulai, ':s' => $selesai, ':st' => $status]);
    return (int) $db->lastInsertId();
}

function ensureClass(PDO $db, string $mapel, string $rombel, int $idTa, string $sem): int {
    $nama = $mapel . ' - ' . $rombel;
    $stmt = $db->prepare('SELECT id_kelas FROM kelas WHERE nama_kelas = :n AND id_tahun_ajaran = :ta AND semester = :sem LIMIT 1');
    $stmt->execute([':n' => $nama, ':ta' => $idTa, ':sem' => $sem]);
    $id = $stmt->fetchColumn();
    if ($id !== false) {
        $db->prepare('UPDATE kelas SET tingkat_kelas = :tk, mata_pelajaran = :mp WHERE id_kelas = :id')
           ->execute([':tk' => $rombel, ':mp' => $mapel, ':id' => (int) $id]);
        return (int) $id;
    }
    $db->prepare('INSERT INTO kelas (nama_kelas, tingkat_kelas, mata_pelajaran, id_tahun_ajaran, semester) VALUES (:n, :tk, :mp, :ta, :sem)')
       ->execute([':n' => $nama, ':tk' => $rombel, ':mp' => $mapel, ':ta' => $idTa, ':sem' => $sem]);
    return (int) $db->lastInsertId();
}

try {
    $db->beginTransaction();

    // 1. 1 Admin Khusus, 3 Pengajar (IPA, IPS, Matematika), 3 Siswa (Akbar, Budi, Citra)
    $idAdmin  = ensureUser($db, 'admin', 'id_admin', 'kode_admin', '7700', 'Admin Sekolah', '1234', 'admin.sekolah@lms.sch.id');
    $idIbuNur = ensureUser($db, 'pengajar', 'id_pengajar', 'kode_pengajar', '4400', 'Ibu Nur (Guru IPA)', '1234', 'ibu.nur@lms.sch.id');
    $idIbuNia = ensureUser($db, 'pengajar', 'id_pengajar', 'kode_pengajar', '4401', 'Ibu Nia (Guru IPS)', '1234', 'ibu.nia@lms.sch.id');
    $idPakIto = ensureUser($db, 'pengajar', 'id_pengajar', 'kode_pengajar', '4402', 'Pak Ito (Guru Matematika)', '1234', 'pak.ito@lms.sch.id');

    $idAkbar = ensureUser($db, 'siswa', 'id_siswa', 'kode_siswa', '3300', 'Akbar', '1234', 'maxakbar19@gmail.com');
    $idBudi  = ensureUser($db, 'siswa', 'id_siswa', 'kode_siswa', '3301', 'Budi Santoso', '1234', 'budisansss@gmail.com');
    $idCitra = ensureUser($db, 'siswa', 'id_siswa', 'kode_siswa', '3302', 'Citra Lestari', '1234', 'citra.lestari@lms.sch.id');

    // Soft-delete akun dummy di luar 1 admin, 3 guru, 3 siswa agar dashboard admin bersih
    $db->exec("UPDATE admin SET is_active = 0, deleted_at = COALESCE(deleted_at, NOW()) WHERE kode_admin <> '7700'");
    $db->exec("UPDATE pengajar SET is_active = 0, deleted_at = COALESCE(deleted_at, NOW()) WHERE kode_pengajar NOT IN ('4400', '4401', '4402')");
    $db->exec("UPDATE siswa SET is_active = 0, deleted_at = COALESCE(deleted_at, NOW()) WHERE kode_siswa NOT IN ('3300', '3301', '3302')");

    // 2. 4 Tahun Ajaran: Semester ini + 3 semester terakhir (Ganjil/Genap)
    $taActive = ensureTA($db, '2026/2027 Ganjil', '2026-07-13', '2026-12-20', 'aktif');
    $taPrev1  = ensureTA($db, '2025/2026 Genap',  '2026-01-05', '2026-06-19', 'nonaktif');
    $taPrev2  = ensureTA($db, '2025/2026 Ganjil', '2025-07-14', '2025-12-19', 'nonaktif');
    $taPrev3  = ensureTA($db, '2024/2025 Genap',  '2025-01-06', '2025-06-20', 'nonaktif');

    // Nonaktifkan/hapus tahun ajaran lama yang tidak terpakai oleh kelas aktif
    $keepTaIds = [$taActive, $taPrev1, $taPrev2, $taPrev3];
    $inTa = implode(',', $keepTaIds);
    $db->exec("UPDATE kelas SET id_tahun_ajaran = {$taActive} WHERE id_tahun_ajaran NOT IN ({$inTa}) OR id_tahun_ajaran IS NULL");
    $db->exec("DELETE FROM tahun_ajaran WHERE id_tahun_ajaran NOT IN ({$inTa})");

    // 3. 9 Kelas Utama: 3 Guru x 3 Jenjang (Kelas 10, 11, 12) - 1 Pengajar 1 Mata Pelajaran
    $specs = [
        [$idIbuNur, 'IPA', 'Kelas X IPA 1'],
        [$idIbuNur, 'IPA', 'Kelas XI IPA 1'],
        [$idIbuNur, 'IPA', 'Kelas XII IPA 1'],
        [$idIbuNia, 'IPS', 'Kelas X IPS 1'],
        [$idIbuNia, 'IPS', 'Kelas XI IPS 1'],
        [$idIbuNia, 'IPS', 'Kelas XII IPS 1'],
        [$idPakIto, 'Matematika', 'Kelas X IPA 1'],
        [$idPakIto, 'Matematika', 'Kelas XI IPA 1'],
        [$idPakIto, 'Matematika', 'Kelas XII IPA 1'],
    ];

    $activeKelasIds = [];
    $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta'));
    $today = $now->format('Y-m-d');
    $startAbs = $now->modify('-1 hour')->format('Y-m-d H:i:s');
    $endAbs   = $now->modify('+8 hours')->format('Y-m-d H:i:s');
    $startTugas = $now->modify('-2 hours')->format('Y-m-d H:i:s');
    $deadlineTugas = $now->modify('+5 days')->format('Y-m-d 23:59:00');

    foreach ($specs as [$idGuru, $mapel, $rombel]) {
        $idKelas = ensureClass($db, $mapel, $rombel, $taActive, 'ganjil');
        $activeKelasIds[] = $idKelas;

        // Pastikan hanya 1 guru pengampu yang sesuai
        $db->prepare('DELETE FROM kelas_pengajar WHERE id_kelas = :k')->execute([':k' => $idKelas]);
        $db->prepare('INSERT INTO kelas_pengajar (id_kelas, id_pengajar, created_at) VALUES (:k, :p, NOW())')
           ->execute([':k' => $idKelas, ':p' => $idGuru]);

        // Daftarkan 3 siswa aktif (Akbar, Budi, Citra)
        foreach ([$idAkbar, $idBudi, $idCitra] as $sid) {
            $db->prepare('INSERT IGNORE INTO kelas_siswa (id_kelas, id_siswa) VALUES (:k, :s)')
               ->execute([':k' => $idKelas, ':s' => $sid]);
        }

        // Pastikan ada minimal 1 materi teks ringkas di kelas ini
        $chkM = $db->prepare('SELECT 1 FROM materi WHERE id_kelas = :k LIMIT 1');
        $chkM->execute([':k' => $idKelas]);
        if ($chkM->fetchColumn() === false) {
            $db->prepare(
                "INSERT INTO materi (id_kelas, id_pengajar, judul, deskripsi, pertemuan, tipe, waktu_upload)
                 VALUES (:k, :p, :j, :d, 1, 'teks', NOW())"
            )->execute([
                ':k' => $idKelas,
                ':p' => $idGuru,
                ':j' => "Pengantar {$mapel} — {$rombel}",
                ':d' => "Ringkasan materi pertemuan 1 mata pelajaran {$mapel} untuk {$rombel}.\nPelajari konsep dasar dan kerjakan latihan tugas serta kuis yang tersedia.",
            ]);
        }

        // Pastikan ada minimal 1 tugas terbuka (waktu_mulai sudah lewat, deadline 5 hari ke depan)
        $chkT = $db->prepare("SELECT 1 FROM tugas WHERE id_kelas = :k AND status = 'terbuka' AND deadline > NOW() LIMIT 1");
        $chkT->execute([':k' => $idKelas]);
        if ($chkT->fetchColumn() === false) {
            $db->prepare(
                "INSERT INTO tugas (id_kelas, id_pengajar, judul, deskripsi, waktu_mulai, deadline, status, waktu_dibuat)
                 VALUES (:k, :p, :j, :d, :wm, :dl, 'terbuka', NOW())"
            )->execute([
                ':k'  => $idKelas,
                ':p'  => $idGuru,
                ':j'  => "Latihan {$mapel} Bab 1 ({$rombel})",
                ':d'  => "Kerjakan soal latihan {$mapel} sesuai materi pertemuan 1 lalu kumpulkan jawaban Anda.",
                ':wm' => $startTugas,
                ':dl' => $deadlineTugas,
            ]);
        }

        // Pastikan ada minimal 1 sesi absensi terbuka hari ini untuk setiap kelas
        $chkA = $db->prepare("SELECT 1 FROM absensi WHERE id_kelas = :k AND id_pengajar = :p AND tanggal = :t AND status = 'terbuka' LIMIT 1");
        $chkA->execute([':k' => $idKelas, ':p' => $idGuru, ':t' => $today]);
        if ($chkA->fetchColumn() === false) {
            $db->prepare(
                "INSERT INTO absensi (id_kelas, id_pengajar, tanggal, waktu_buka, waktu_tutup, status, mode)
                 VALUES (:k, :p, :t, :wb, :wt, 'terbuka', 'siswa')"
            )->execute([
                ':k'  => $idKelas,
                ':p'  => $idGuru,
                ':t'  => $today,
                ':wb' => $startAbs,
                ':wt' => $endAbs,
            ]);
        }
    }

    // Lepaskan penugasan kelas lain di luar 9 kelas resmi agar 1 guru = 1 mapel (3 jenjang: 10, 11, 12)
    $inKelas = implode(',', $activeKelasIds);
    $db->exec("DELETE FROM kelas_pengajar WHERE id_kelas NOT IN ({$inKelas})");
    $db->exec("DELETE FROM kelas_siswa WHERE id_kelas NOT IN ({$inKelas}) AND id_siswa IN ({$idAkbar}, {$idBudi}, {$idCitra})");

    $db->commit();
    echo "Seeder Final LMS sukses!\n";
    echo "- Admin  : 7700 (Admin Sekolah, pass: 1234)\n";
    echo "- Guru   : 4400 (Ibu Nur - IPA), 4401 (Ibu Nia - IPS), 4402 (Pak Ito - Matematika) — masing-masing 3 kelas (X, XI, XII)\n";
    echo "- Siswa  : 3300 (Akbar), 3301 (Budi Santoso), 3302 (Citra Lestari)\n";
    echo "- Tahun  : 2026/2027 Ganjil (aktif) + 3 semester terakhir (2025/2026 Genap, 2025/2026 Ganjil, 2024/2025 Genap)\n";
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    fwrite(STDERR, "Seeder error: " . $e->getMessage() . "\n");
    exit(1);
}
