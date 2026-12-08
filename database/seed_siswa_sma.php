<?php
/**
 * Seeder idempoten & aditif untuk data SMA Siswa (Akbar 3300 & Budi Santoso 3301),
 * Tahun Ajaran 2023/2024 s.d. 2026/2027, Kelas 10-12, Materi referensi nyata
 * (YouTube, Wikipedia/Kemendikdasmen, PDF), Tugas, Kuis (skala 100), dan Absensi.
 *
 * ATURAN KETAT: Tidak menghapus data lama buatan Project Manager.
 */

require_once __DIR__ . '/../backend/config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    fwrite(STDERR, "Gagal terhubung ke database lmsdb.\n");
    exit(1);
}

$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

function ensureTahunAjaran(PDO $db, string $nama, string $mulai, string $selesai, string $status): int
{
    $stmt = $db->prepare('SELECT id_tahun_ajaran FROM tahun_ajaran WHERE nama_tahun_ajaran = :nama LIMIT 1');
    $stmt->execute([':nama' => $nama]);
    $existing = $stmt->fetchColumn();
    if ($existing !== false) {
        return (int) $existing;
    }

    $ins = $db->prepare(
        'INSERT INTO tahun_ajaran (nama_tahun_ajaran, tanggal_mulai, tanggal_selesai, status)
         VALUES (:nama, :mulai, :selesai, :status)'
    );
    $ins->execute([
        ':nama' => $nama,
        ':mulai' => $mulai,
        ':selesai' => $selesai,
        ':status' => $status,
    ]);
    return (int) $db->lastInsertId();
}

function ensureRoleAccount(
    PDO $db,
    string $table,
    string $idCol,
    string $kodeCol,
    string $kode,
    string $nama,
    string $plainPassword,
    string $email
): int {
    // Hindari bentrok email unik pada akun uji lain tanpa menghapus baris PM
    $emailCheck = $db->prepare("SELECT {$idCol}, {$kodeCol} FROM {$table} WHERE email = :email LIMIT 1");
    $emailCheck->execute([':email' => $email]);
    $holder = $emailCheck->fetch(PDO::FETCH_ASSOC);
    if ($holder && $holder[$kodeCol] !== $kode) {
        $db->prepare("UPDATE {$table} SET email = NULL WHERE {$idCol} = :id")
           ->execute([':id' => (int) $holder[$idCol]]);
    }

    $stmt = $db->prepare("SELECT {$idCol} FROM {$table} WHERE {$kodeCol} = :kode LIMIT 1");
    $stmt->execute([':kode' => $kode]);
    $existing = $stmt->fetchColumn();
    $hash = password_hash($plainPassword, PASSWORD_BCRYPT);

    if ($existing !== false) {
        $db->prepare("UPDATE {$table} SET nama = :nama, password = :password, email = :email, is_active = 1, deleted_at = NULL WHERE {$idCol} = :id")
           ->execute([
               ':nama' => $nama,
               ':password' => $hash,
               ':email' => $email,
               ':id' => (int) $existing,
           ]);
        return (int) $existing;
    }

    $db->prepare("INSERT INTO {$table} ({$kodeCol}, nama, password, email, is_active, deleted_at) VALUES (:kode, :nama, :password, :email, 1, NULL)")
       ->execute([
           ':kode' => $kode,
           ':nama' => $nama,
           ':password' => $hash,
           ':email' => $email,
       ]);
    return (int) $db->lastInsertId();
}

function ensureAdmin(PDO $db, string $kode, string $nama, string $plainPassword, string $email): int
{
    return ensureRoleAccount($db, 'admin', 'id_admin', 'kode_admin', $kode, $nama, $plainPassword, $email);
}

function ensurePengajar(PDO $db, string $kode, string $nama, string $plainPassword, string $email): int
{
    return ensureRoleAccount($db, 'pengajar', 'id_pengajar', 'kode_pengajar', $kode, $nama, $plainPassword, $email);
}

function ensureSiswa(PDO $db, string $kode, string $nama, string $plainPassword, string $email): int
{
    return ensureRoleAccount($db, 'siswa', 'id_siswa', 'kode_siswa', $kode, $nama, $plainPassword, $email);
}

function ensureKelas(PDO $db, string $namaKelas, int $idTahunAjaran, string $semester): int
{
    $parts = explode(' - ', $namaKelas, 2);
    $mapel = trim($parts[0]);
    $rombel = isset($parts[1]) ? trim($parts[1]) : $namaKelas;

    $stmt = $db->prepare(
        'SELECT id_kelas FROM kelas WHERE nama_kelas = :nama AND id_tahun_ajaran = :ta AND semester = :sem LIMIT 1'
    );
    $stmt->execute([
        ':nama' => $namaKelas,
        ':ta' => $idTahunAjaran,
        ':sem' => $semester,
    ]);
    $existing = $stmt->fetchColumn();
    if ($existing !== false) {
        $db->prepare('UPDATE kelas SET tingkat_kelas = :tk, mata_pelajaran = :mp WHERE id_kelas = :id')
           ->execute([':tk' => $rombel, ':mp' => $mapel, ':id' => (int) $existing]);
        return (int) $existing;
    }

    $ins = $db->prepare(
        'INSERT INTO kelas (nama_kelas, tingkat_kelas, mata_pelajaran, id_tahun_ajaran, semester)
         VALUES (:nama, :tk, :mp, :ta, :sem)'
    );
    $ins->execute([
        ':nama' => $namaKelas,
        ':tk' => $rombel,
        ':mp' => $mapel,
        ':ta' => $idTahunAjaran,
        ':sem' => $semester,
    ]);
    return (int) $db->lastInsertId();
}

function ensureKelasPengajar(PDO $db, int $idKelas, int $idPengajar): void
{
    $stmt = $db->prepare(
        'SELECT 1 FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar = :p LIMIT 1'
    );
    $stmt->execute([':k' => $idKelas, ':p' => $idPengajar]);
    if ($stmt->fetchColumn() === false) {
        $db->prepare('INSERT INTO kelas_pengajar (id_kelas, id_pengajar) VALUES (:k, :p)')
           ->execute([':k' => $idKelas, ':p' => $idPengajar]);
    }
}

function ensureKelasSiswa(PDO $db, int $idKelas, int $idSiswa): void
{
    $stmt = $db->prepare(
        'SELECT 1 FROM kelas_siswa WHERE id_kelas = :k AND id_siswa = :s LIMIT 1'
    );
    $stmt->execute([':k' => $idKelas, ':s' => $idSiswa]);
    if ($stmt->fetchColumn() === false) {
        $db->prepare('INSERT INTO kelas_siswa (id_kelas, id_siswa) VALUES (:k, :s)')
           ->execute([':k' => $idKelas, ':s' => $idSiswa]);
    }
}

function ensureMateri(
    PDO $db,
    int $idKelas,
    int $idPengajar,
    int $pertemuan,
    string $judul,
    string $deskripsi,
    string $tipe,
    ?string $file,
    ?string $link,
    string $waktuUpload
): int {
    $stmt = $db->prepare('SELECT id_materi FROM materi WHERE id_kelas = :k AND judul = :j LIMIT 1');
    $stmt->execute([':k' => $idKelas, ':j' => $judul]);
    $existing = $stmt->fetchColumn();
    if ($existing !== false) {
        $db->prepare(
            'UPDATE materi SET id_pengajar = :pid, deskripsi = :d, pertemuan = :p, tipe = :t, file = :f, link = :l WHERE id_materi = :id'
        )->execute([
            ':pid' => $idPengajar,
            ':d' => $deskripsi,
            ':p' => $pertemuan,
            ':t' => $tipe,
            ':f' => $file,
            ':l' => $link,
            ':id' => (int) $existing,
        ]);
        return (int) $existing;
    }

    $ins = $db->prepare(
        'INSERT INTO materi (id_kelas, id_pengajar, judul, deskripsi, pertemuan, tipe, file, link, waktu_upload)
         VALUES (:k, :p_id, :j, :d, :pert, :t, :f, :l, :w)'
    );
    $ins->execute([
        ':k' => $idKelas,
        ':p_id' => $idPengajar,
        ':j' => $judul,
        ':d' => $deskripsi,
        ':pert' => $pertemuan,
        ':t' => $tipe,
        ':f' => $file,
        ':l' => $link,
        ':w' => $waktuUpload,
    ]);
    return (int) $db->lastInsertId();
}

function ensureMateriSelesai(PDO $db, int $idMateri, int $idSiswa, string $waktu): void
{
    $stmt = $db->prepare('SELECT 1 FROM materi_selesai WHERE id_materi = :m AND id_siswa = :s LIMIT 1');
    $stmt->execute([':m' => $idMateri, ':s' => $idSiswa]);
    if ($stmt->fetchColumn() === false) {
        $db->prepare('INSERT INTO materi_selesai (id_materi, id_siswa, waktu_selesai) VALUES (:m, :s, :w)')
           ->execute([':m' => $idMateri, ':s' => $idSiswa, ':w' => $waktu]);
    }
}

function ensureTugas(
    PDO $db,
    int $idKelas,
    int $idPengajar,
    string $judul,
    string $deskripsi,
    ?string $file,
    string $waktuMulai,
    string $deadline,
    string $status
): int {
    $stmt = $db->prepare('SELECT id_tugas FROM tugas WHERE id_kelas = :k AND judul = :j LIMIT 1');
    $stmt->execute([':k' => $idKelas, ':j' => $judul]);
    $existing = $stmt->fetchColumn();
    if ($existing !== false) {
        $db->prepare('UPDATE tugas SET id_pengajar = :p WHERE id_tugas = :id')
           ->execute([':p' => $idPengajar, ':id' => (int) $existing]);
        return (int) $existing;
    }

    $ins = $db->prepare(
        'INSERT INTO tugas (id_kelas, id_pengajar, judul, deskripsi, file, deadline, status, waktu_dibuat, waktu_mulai)
         VALUES (:k, :p, :j, :d, :f, :dl, :st, :wd, :wm)'
    );
    $ins->execute([
        ':k' => $idKelas,
        ':p' => $idPengajar,
        ':j' => $judul,
        ':d' => $deskripsi,
        ':f' => $file,
        ':dl' => $deadline,
        ':st' => $status,
        ':wd' => $waktuMulai,
        ':wm' => $waktuMulai,
    ]);
    return (int) $db->lastInsertId();
}

function ensurePengumpulanTugas(PDO $db, int $idTugas, int $idSiswa, ?string $file, ?string $teks, string $waktu): void
{
    $stmt = $db->prepare('SELECT 1 FROM pengumpulan_tugas WHERE id_tugas = :t AND id_siswa = :s LIMIT 1');
    $stmt->execute([':t' => $idTugas, ':s' => $idSiswa]);
    if ($stmt->fetchColumn() === false) {
        $db->prepare(
            'INSERT INTO pengumpulan_tugas (id_tugas, id_siswa, file, teks, waktu_upload, waktu_pengumpulan)
             VALUES (:t, :s, :f, :tx, :w1, :w2)'
        )->execute([
            ':t' => $idTugas,
            ':s' => $idSiswa,
            ':f' => $file,
            ':tx' => $teks,
            ':w1' => $waktu,
            ':w2' => $waktu,
        ]);
    }
}

function ensureKuisWithQuestions(
    PDO $db,
    int $idKelas,
    int $idPengajar,
    string $judul,
    string $deskripsi,
    string $waktuMulai,
    string $waktuSelesai,
    int $durasiMenit,
    string $status,
    array $questions
): array {
    $stmt = $db->prepare('SELECT id_kuis FROM kuis WHERE id_kelas = :k AND judul = :j LIMIT 1');
    $stmt->execute([':k' => $idKelas, ':j' => $judul]);
    $existingId = $stmt->fetchColumn();

    if ($existingId !== false) {
        $idKuis = (int) $existingId;
        $db->prepare('UPDATE kuis SET id_pengajar = :p WHERE id_kuis = :id')
           ->execute([':p' => $idPengajar, ':id' => $idKuis]);
    } else {
        $ins = $db->prepare(
            'INSERT INTO kuis (id_kelas, id_pengajar, judul, deskripsi, waktu_mulai, waktu_selesai, durasi_menit, status, waktu_dibuat)
             VALUES (:k, :p, :j, :d, :wm, :ws, :dur, :st, :wd)'
        );
        $ins->execute([
            ':k' => $idKelas,
            ':p' => $idPengajar,
            ':j' => $judul,
            ':d' => $deskripsi,
            ':wm' => $waktuMulai,
            ':ws' => $waktuSelesai,
            ':dur' => $durasiMenit,
            ':st' => $status,
            ':wd' => $waktuMulai,
        ]);
        $idKuis = (int) $db->lastInsertId();
    }

    $soalCheck = $db->prepare('SELECT id_soal, kunci_jawaban, poin FROM soal_kuis WHERE id_kuis = :k ORDER BY urutan ASC');
    $soalCheck->execute([':k' => $idKuis]);
    $existingSoal = $soalCheck->fetchAll(PDO::FETCH_ASSOC);

    if (count($existingSoal) === 0) {
        $insSoal = $db->prepare(
            'INSERT INTO soal_kuis (id_kuis, tipe_soal, soal, pilihan_a, pilihan_b, pilihan_c, pilihan_d, kunci_jawaban, poin, urutan)
             VALUES (:k, :t, :s, :a, :b, :c, :d, :kunci, :poin, :urutan)'
        );
        foreach ($questions as $idx => $q) {
            $insSoal->execute([
                ':k' => $idKuis,
                ':t' => 'pilihan_ganda',
                ':s' => $q['soal'],
                ':a' => $q['a'],
                ':b' => $q['b'],
                ':c' => $q['c'],
                ':d' => $q['d'],
                ':kunci' => $q['kunci'],
                ':poin' => $q['poin'],
                ':urutan' => $idx + 1,
            ]);
        }
        $soalCheck->execute([':k' => $idKuis]);
        $existingSoal = $soalCheck->fetchAll(PDO::FETCH_ASSOC);
    }

    return ['id_kuis' => $idKuis, 'soal' => $existingSoal];
}

function ensureCompletedAttempt(PDO $db, int $idKuis, array $soalRows, int $idSiswa, int $wrongCount, string $waktuMulai, string $waktuSelesai): void
{
    $stmt = $db->prepare('SELECT 1 FROM percobaan_kuis WHERE id_kuis = :k AND id_siswa = :s LIMIT 1');
    $stmt->execute([':k' => $idKuis, ':s' => $idSiswa]);
    if ($stmt->fetchColumn() !== false) {
        return;
    }

    $totalScore = 0.0;
    $jawabanData = [];
    $totalSoal = count($soalRows);
    foreach ($soalRows as $i => $s) {
        $isWrong = ($i >= ($totalSoal - $wrongCount));
        $poin = (float) $s['poin'];
        $earned = $isWrong ? 0.0 : $poin;
        $totalScore += $earned;

        $kunci = $s['kunci_jawaban'];
        $wrongOpt = $kunci === 'A' ? 'B' : 'A';
        $jawabanData[] = [
            'id_soal' => (int) $s['id_soal'],
            'jawaban' => $isWrong ? $wrongOpt : $kunci,
            'nilai' => number_format($earned, 2, '.', ''),
        ];
    }

    $insPerc = $db->prepare(
        "INSERT INTO percobaan_kuis (id_kuis, id_siswa, nomor_percobaan, waktu_mulai, waktu_selesai, status, nilai_otomatis, nilai_manual, nilai_total)
         VALUES (:k, :s, 1, :wm, :ws, 'selesai', :no, 0.00, :nt)"
    );
    $scoreFmt = number_format($totalScore, 2, '.', '');
    $insPerc->execute([
        ':k' => $idKuis,
        ':s' => $idSiswa,
        ':wm' => $waktuMulai,
        ':ws' => $waktuSelesai,
        ':no' => $scoreFmt,
        ':nt' => $scoreFmt,
    ]);
    $idPercobaan = (int) $db->lastInsertId();

    $insJaw = $db->prepare(
        "INSERT INTO jawaban_kuis (id_percobaan, id_soal, jawaban, nilai_diperoleh, status_penilaian)
         VALUES (:p, :s, :j, :n, 'selesai')"
    );
    foreach ($jawabanData as $jd) {
        $insJaw->execute([
            ':p' => $idPercobaan,
            ':s' => $jd['id_soal'],
            ':j' => $jd['jawaban'],
            ':n' => $jd['nilai'],
        ]);
    }
}

function ensureAbsensiAndAttendance(
    PDO $db,
    int $idKelas,
    int $idPengajar,
    string $tanggal,
    string $waktuBuka,
    ?string $waktuTutup,
    string $statusSesi,
    string $mode,
    array $attendanceBySiswa
): int {
    $stmt = $db->prepare('SELECT id_absensi FROM absensi WHERE id_kelas = :k AND tanggal = :t AND waktu_buka = :wb LIMIT 1');
    $stmt->execute([':k' => $idKelas, ':t' => $tanggal, ':wb' => $waktuBuka]);
    $existing = $stmt->fetchColumn();

    if ($existing !== false) {
        $idAbsensi = (int) $existing;
        $db->prepare('UPDATE absensi SET id_pengajar = :p WHERE id_absensi = :id')
           ->execute([':p' => $idPengajar, ':id' => $idAbsensi]);
    } else {
        $ins = $db->prepare(
            'INSERT INTO absensi (id_kelas, id_pengajar, tanggal, waktu_buka, waktu_tutup, status, mode)
             VALUES (:k, :p, :t, :wb, :wt, :st, :md)'
        );
        $ins->execute([
            ':k' => $idKelas,
            ':p' => $idPengajar,
            ':t' => $tanggal,
            ':wb' => $waktuBuka,
            ':wt' => $waktuTutup,
            ':st' => $statusSesi,
            ':md' => $mode,
        ]);
        $idAbsensi = (int) $db->lastInsertId();
    }

    foreach ($attendanceBySiswa as $idSiswa => $att) {
        if ($att === null) {
            continue;
        }
        $chk = $db->prepare('SELECT 1 FROM kehadiran WHERE id_absensi = :a AND id_siswa = :s LIMIT 1');
        $chk->execute([':a' => $idAbsensi, ':s' => $idSiswa]);
        if ($chk->fetchColumn() === false) {
            $db->prepare(
                'INSERT INTO kehadiran (id_absensi, id_siswa, waktu_absen, status, catatan_siswa)
                 VALUES (:a, :s, :w, :st, :cat)'
            )->execute([
                ':a' => $idAbsensi,
                ':s' => $idSiswa,
                ':w' => $att['waktu'],
                ':st' => $att['status'],
                ':cat' => $att['catatan'] ?? null,
            ]);
        }
    }

    return $idAbsensi;
}

try {
    $db->beginTransaction();

    // 1. Admin & 3 Pengajar resmi sesuai spesifikasi:
    //    - 4400 : Ibu Nur (Guru IPA)
    //    - 4401 : Ibu Nia (Guru IPS)
    //    - 4402 : Pak Ito (Guru Matematika)
    $idAdminSim = ensureAdmin($db, '7700', 'Admin Sekolah', '1234', 'admin.sekolah@lms.sch.id');
    $idIbuNur   = ensurePengajar($db, '4400', 'Ibu Nur (Guru IPA)', '1234', 'ibu.nur@lms.sch.id');
    $idIbuNia   = ensurePengajar($db, '4401', 'Ibu Nia (Guru IPS)', '1234', 'ibu.nia@lms.sch.id');
    $idPakIto   = ensurePengajar($db, '4402', 'Pak Ito (Guru Matematika)', '1234', 'pak.ito@lms.sch.id');

    // Nonaktifkan akun pengajar dummy selain 3 guru utama (Soft Delete agar FK historis tetap aman)
    $db->prepare(
        "UPDATE pengajar
            SET is_active = 0, deleted_at = COALESCE(deleted_at, NOW())
          WHERE kode_pengajar NOT IN ('4400', '4401', '4402')"
    )->execute();

    // Helper penentu guru pengampu berdasarkan mata pelajaran (IPA -> Ibu Nur, IPS/Sosial -> Ibu Nia, Matematika -> Pak Ito)
    $resolveTeacherId = static function (string $namaKelas) use ($idIbuNur, $idIbuNia, $idPakIto): int {
        $lower = mb_strtolower($namaKelas, 'UTF-8');
        if (str_contains($lower, 'matematika') || str_contains($lower, 'informatika')) {
            return $idPakIto;
        }
        if (str_contains($lower, 'ipa') && (str_starts_with($lower, 'ipa') || str_contains($lower, 'fisika') || str_contains($lower, 'biologi') || str_contains($lower, 'kimia'))) {
            return $idIbuNur;
        }
        return $idIbuNia;
    };

    // Bersihkan 3 kuis uji sampah dari Lampiran 2 pada kelas 1 (tanpa menghapus kelas 1 PM)
    $junkQuizStmt = $db->prepare(
        "SELECT id_kuis FROM kuis
         WHERE id_kelas = 1 AND id_kuis IN (1, 2, 3) AND judul IN ('kuis 1', 'gvjvhvhjvh', 'besok')"
    );
    $junkQuizStmt->execute();
    $junkQuizIds = $junkQuizStmt->fetchAll(PDO::FETCH_COLUMN);
    if (!empty($junkQuizIds)) {
        $placeholders = implode(',', array_fill(0, count($junkQuizIds), '?'));
        $db->prepare("DELETE jk FROM jawaban_kuis jk INNER JOIN percobaan_kuis pk ON pk.id_percobaan = jk.id_percobaan WHERE pk.id_kuis IN ({$placeholders})")
           ->execute($junkQuizIds);
        $db->prepare("DELETE FROM percobaan_kuis WHERE id_kuis IN ({$placeholders})")
           ->execute($junkQuizIds);
        $db->prepare("DELETE FROM soal_kuis WHERE id_kuis IN ({$placeholders})")
           ->execute($junkQuizIds);
        $db->prepare("DELETE FROM kuis WHERE id_kuis IN ({$placeholders})")
           ->execute($junkQuizIds);
    }

    // 2. Tahun Ajaran 2023/2024 s.d. 2026/2027
    $ta2023 = ensureTahunAjaran($db, '2023/2024', '2023-07-17', '2024-06-21', 'nonaktif');
    $ta2024 = ensureTahunAjaran($db, '2024/2025', '2024-07-15', '2025-06-20', 'nonaktif');
    $ta2025 = ensureTahunAjaran($db, '2025/2026', '2025-07-14', '2026-06-19', 'nonaktif');
    $ta2026 = ensureTahunAjaran($db, '2026/2027', '2026-07-13', '2027-06-18', 'aktif');

    // 3. Siswa Akbar (3300) & Budi Santoso (3301) — data 3333 siswa PM tetap utuh
    $idAkbar = ensureSiswa($db, '3300', 'Akbar', '1234', 'maxakbar19@gmail.com');
    $idBudi = ensureSiswa($db, '3301', 'Budi Santoso', '1234', 'budisansss@gmail.com');

    // Tanggal relatif dari hari ini (agar kuis & tugas terbuka tetap aktif saat diuji)
    $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Jakarta'));
    $todayStr = $now->format('Y-m-d');
    $twoDaysAgo = $now->modify('-2 days')->format('Y-m-d H:i:s');
    $fiveDaysAgo = $now->modify('-5 days')->format('Y-m-d H:i:s');
    $tenDaysAgo = $now->modify('-10 days')->format('Y-m-d H:i:s');
    $inTwoDays = $now->modify('+2 days')->format('Y-m-d 23:59:00');
    $inSevenDays = $now->modify('+7 days')->format('Y-m-d 23:59:00');
    $inFourteenDays = $now->modify('+14 days')->format('Y-m-d 23:59:00');
    $openAbsenStart = $now->modify('-1 hour')->format('Y-m-d H:i:s');
    $openAbsenEnd = $now->modify('+8 hours')->format('Y-m-d H:i:s');

    // 4. Definisi Kelas SMA (Kelas 10, 11, 12 across 2023/2024 - 2026/2027)
    // Setiap entri dilengkapi materi referensi nyata (YouTube/Wikipedia/Kemendikdasmen/PDF), tugas, kuis, absensi
    $classesSpec = [
        // --- TAHUN AJARAN 2026/2027 (AKTIF - KELAS XII IPA 1 - SEMESTER GANJIL: 9 MAPEL FIGMA) ---
        [
            'nama' => 'Matematika - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Persamaan Trigonometri Bentuk Linear & Kuadrat',
                    'desc' => 'Video pembelajaran Matematika SMA tentang penyelesaian persamaan sinus, cosinus, dan tangen pada interval sudut istimewa (0° - 360°) beserta penerapannya.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=VmWoUFxBwr0',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
                [
                    'p' => 2,
                    'judul' => 'Fungsi Eksponen, Pertumbuhan & Peluruhan',
                    'desc' => 'Pembahasan grafik fungsi eksponen, sifat perpangkatan, serta pemodelan matematika pada kasus pertumbuhan dan peluruhan.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=fj4B6etl8zs',
                    'done_akbar' => true,
                    'done_budi' => false,
                ],
                [
                    'p' => 3,
                    'judul' => 'Modul Ringkasan Matematika SMA & Latihan Terbimbing',
                    'desc' => 'Dokumen PDF ringkasan materi, rumus inti, dan contoh soal analisis Matematika SMA tingkat lanjut.',
                    'tipe' => 'file',
                    'file' => 'materi/45868871430c816ca71a59b1530df6a8.pdf',
                    'link' => 'https://buku.kemendikdasmen.go.id/',
                    'done_akbar' => false,
                    'done_budi' => false,
                ],
            ],
            'tugas_open' => [
                'judul' => 'Latihan Soal Persamaan Trigonometri Sudut Istimewa',
                'desc' => 'Selesaikan 5 soal himpunan penyelesaian persamaan sin(x) dan cos(x) pada interval 0° <= x <= 360°, lalu unggah jawaban dalam bentuk PDF atau ketik langsung langkah penyelesaiannya.',
                'file' => 'tugas/0db30f0da8fc1ca6b73b0e57c177be11.pdf',
                'deadline' => $inTwoDays,
            ],
            'tugas_done' => [
                'judul' => 'Analisis Grafik Fungsi Eksponen',
                'desc' => 'Buatlah sketsa dan analisis domain, range, serta asimtot fungsi eksponen f(x) = 2^x.',
                'file' => 'tugas/1f652e772991ab596435f7dcfe53cd0d.pdf',
                'teks' => 'Fungsi f(x)=2^x memiliki domain seluruh bilangan real R, range (0, infinity), melalui titik (0,1), dan asimtot datar y=0.',
                'score' => 88,
            ],
            'kuis_open' => [
                'judul' => 'Kuis Matematika : Sudut Istimewa & Trigonometri',
                'desc' => 'Evaluasi konsep trigonometri dasar, identitas pythagoras, dan persamaan sudut istimewa (Skala 0-100).',
                'durasi' => 30,
                'questions' => [
                    ['soal' => 'Nilai dari sin(30°) + cos(60°) adalah...', 'a' => '1', 'b' => '1/2', 'c' => '√3', 'd' => '0', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Nilai tan(45°) pada kuadran I sama dengan...', 'a' => '0', 'b' => '1', 'c' => '√3', 'd' => '1/2 √2', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Jika sin(x) = 1/2 untuk 0° ≤ x ≤ 90°, maka nilai x adalah...', 'a' => '15°', 'b' => '45°', 'c' => '30°', 'd' => '60°', 'kunci' => 'C', 'poin' => 25],
                    ['soal' => 'Identitas dasar trigonometri yang selalu bernilai benar adalah...', 'a' => 'sin²x + cos²x = 1', 'b' => 'sin x + cos x = 1', 'c' => 'tan x = cos x / sin x', 'd' => 'sin²x - cos²x = 1', 'kunci' => 'A', 'poin' => 25],
                ],
            ],
            'kuis_done' => [
                'judul' => 'Kuis Matematika : Fungsi Eksponen & Logaritma',
                'desc' => 'Evaluasi bab eksponen dan logaritma kelas XII IPA.',
                'akbar_wrong' => 0, // 100
                'budi_wrong' => 1,  // 75
                'questions' => [
                    ['soal' => 'Nilai dari 2⁵ adalah...', 'a' => '16', 'b' => '32', 'c' => '64', 'd' => '10', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Nilai ²log(8) sama dengan...', 'a' => '3', 'b' => '4', 'c' => '2', 'd' => '8', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Untuk semua a ≠ 0, nilai a⁰ adalah...', 'a' => '0', 'b' => 'a', 'c' => '1', 'd' => '-1', 'kunci' => 'C', 'poin' => 25],
                    ['soal' => 'Titik potong grafik y = 3ˣ dengan sumbu Y adalah...', 'a' => '(0, 3)', 'b' => '(1, 0)', 'c' => '(3, 0)', 'd' => '(0, 1)', 'kunci' => 'D', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => true,
            'absensi_history' => [
                ['days_ago' => 14, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
                ['days_ago' => 7,  'akbar' => 'hadir', 'budi' => 'izin',  'cat' => 'Lomba Olimpiade Matematika'],
            ],
        ],
        [
            'nama' => 'Bahasa Indonesia - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Struktur & Kaidah Kebahasaan Teks Eksposisi',
                    'desc' => 'Pembahasan video pembelajaran SMA tentang tesis, argumentasi, penegasan ulang, serta penggunaan konjungsi kausalitas dalam teks eksposisi.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=9RrrgXPHGJk',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
                [
                    'p' => 2,
                    'judul' => 'Panduan Membaca Kritis & Resensi Karya Ilmiah',
                    'desc' => 'Referensi resmi Kemendikdasmen SIBI Buku Teks Bahasa Indonesia SMA Kurikulum Merdeka beserta modul PDF.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://buku.kemendikdasmen.go.id/',
                    'done_akbar' => true,
                    'done_budi' => false,
                ],
            ],
            'tugas_open' => [
                'judul' => 'Tugas Resume Struktur Teks Eksposisi',
                'desc' => 'Identifikasi bagian Tesis, Rangkaian Argumen, dan Penegasan Ulang dari artikel ilmiah populer pilihan Anda.',
                'file' => 'tugas/51ac6acc52abd6e023faab3c1d408e2d.pdf',
                'deadline' => $inSevenDays,
            ],
            'tugas_done' => [
                'judul' => 'Analisis Kalimat Fakta dan Opini Editorial',
                'desc' => 'Klasifikasikan minimal 5 kalimat fakta dan 5 kalimat opini dari tajuk rencana surat kabar nasional.',
                'file' => null,
                'teks' => 'Fakta ditandai data kuantitatif terverifikasi tanggal/angka; opini ditandai verba modalitas seperti sebaiknya dan menurut penulis.',
                'score' => 84,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Bahasa Indonesia : Teks Editorial & Kebahasaan',
                'desc' => 'Penilaian pengetahuan tentang struktur teks eksposisi, kalimat efektif, dan EYD V.',
                'akbar_wrong' => 1, // 80
                'budi_wrong' => 1,  // 80
                'questions' => [
                    ['soal' => 'Bagian pembuka teks eksposisi yang memuat sudut pandang penulis disebut...', 'a' => 'Tesis', 'b' => 'Koda', 'c' => 'Orientasi', 'd' => 'Abstrak', 'kunci' => 'A', 'poin' => 20],
                    ['soal' => 'Kata baku sesuai KBBI berikut ini adalah...', 'a' => 'Aktifitas', 'b' => 'Aktivitas', 'c' => 'Apotik', 'd' => 'Analisa', 'kunci' => 'B', 'poin' => 20],
                    ['soal' => 'Paragraf yang kalimat utamanya di awal disebut paragraf...', 'a' => 'Induktif', 'b' => 'Campuran', 'c' => 'Deduktif', 'd' => 'Naratif', 'kunci' => 'C', 'poin' => 20],
                    ['soal' => 'Penulisan tanda baca yang benar pada kalimat langsung terdapat pada...', 'a' => 'Kata Ibu: saya berangkat.', 'b' => '"Saya siap belajar," ujar Akbar.', 'c' => 'Ibu bertanya "Kapan pulang"', 'd' => 'Dia berkata; saya hadir.', 'kunci' => 'B', 'poin' => 20],
                    ['soal' => 'Tujuan utama teks eksposisi adalah...', 'a' => 'Menghibur pembaca', 'b' => 'Memaparkan informasi dan gagasan objektif', 'c' => 'Menggambarkan objek secara inderawi', 'd' => 'Menceritakan kronologi tokoh', 'kunci' => 'B', 'poin' => 20],
                ],
            ],
            'absensi_open_today' => true,
            'absensi_history' => [
                ['days_ago' => 10, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
                ['days_ago' => 3,  'akbar' => 'izin',  'budi' => 'hadir', 'cat' => '[Sakit] Demam ringan, istirahat'],
            ],
        ],
        [
            'nama' => 'Pendidikan Kewarganegaraan - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Kedudukan Pancasila sebagai Ideologi & Sumber Hukum',
                    'desc' => 'Referensi ensiklopedia Pancasila: sejarah perumusan BPUPK 1 Juni 1945, Pembukaan UUD 1945, dan implementasi nilai sila dalam kehidupan berbangsa.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://id.wikipedia.org/wiki/Pancasila',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
                [
                    'p' => 2,
                    'judul' => 'Modul Hak dan Kewajiban Warga Negara (PDF)',
                    'desc' => 'Bahan bacaan PDF tentang pasal-pasal HAM dalam UUD NRI Tahun 1945 serta penegakan hukum yang berkeadilan.',
                    'tipe' => 'file',
                    'file' => 'materi/182f8e1f7270b5ed7c3acdaff78efc19.pdf',
                    'link' => null,
                    'done_akbar' => false,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Studi Kasus Pelaksanaan Demokrasi Pancasila',
                'desc' => 'Tuliskan ringkasan contoh implementasi Sila ke-4 Pancasila di lingkungan sekolah.',
                'file' => null,
                'teks' => 'Musyawarah mufakat dalam pemilihan ketua OSIS dan penyusunan tata tertib kelas mencerminkan prinsip kerakyatan yang dipimpin oleh hikmat kebijaksanaan.',
                'score' => 86,
            ],
            'kuis_done' => [
                'judul' => 'Kuis PPKn : Ideologi Pancasila & Konstitusi',
                'desc' => 'Evaluasi pemahaman dasar negara dan konstitusi RI.',
                'akbar_wrong' => 1, // 75
                'budi_wrong' => 0,  // 100
                'questions' => [
                    ['soal' => 'Hari Lahir Pancasila diperingati setiap tanggal...', 'a' => '17 Agustus', 'b' => '1 Juni', 'c' => '28 Oktober', 'd' => '10 November', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Rumusan sah Pancasila terdapat dalam Pembukaan UUD 1945 alinea...', 'a' => 'Pertama', 'b' => 'Kedua', 'c' => 'Ketiga', 'd' => 'Keempat', 'kunci' => 'D', 'poin' => 25],
                    ['soal' => 'Semboyan Bhinneka Tunggal Ika berasal dari kitab...', 'a' => 'Sutasoma', 'b' => 'Negarakertagama', 'c' => 'Pararaton', 'd' => 'Arjunawiwaha', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Sistem pemerintahan negara Indonesia menurut UUD 1945 adalah...', 'a' => 'Monarki', 'b' => 'Parlementer', 'c' => 'Presidensial', 'd' => 'Serikat', 'kunci' => 'C', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 12, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
                ['days_ago' => 5,  'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'Bahasa Inggris - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Narrative Text & Simple Past Tense Grammar',
                    'desc' => 'Video pembelajaran GIA Academy membahas generic structure (Orientation, Complication, Resolution) dan language features Narrative Text SMA.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=GRQm4x6GtAo',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
                [
                    'p' => 2,
                    'judul' => 'Modul Analytical Exposition & Reading Comprehension',
                    'desc' => 'Latihan membaca dan menganalisis argumen dalam teks eksposisi bahasa Inggris tingkat SMA.',
                    'tipe' => 'file',
                    'file' => 'materi/437c580a2f49233778d3cc31b5b94589.pdf',
                    'link' => null,
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Essay Writing: Unforgettable Educational Experience',
                'desc' => 'Write a short 2-paragraph recount essay using Simple Past Tense.',
                'file' => 'tugas/b1bd11ea5be44674625d6ae9412e5534.pdf',
                'teks' => 'Last semester, our class visited the national science museum and observed classical mechanics experiments together.',
                'score' => 92,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Bahasa Inggris : Past Tense & Narrative Structure',
                'desc' => 'Tes tata bahasa Past Tense dan pemahaman teks naratif.',
                'akbar_wrong' => 0, // 100
                'budi_wrong' => 1,  // 75
                'questions' => [
                    ['soal' => 'The generic structure of Narrative Text begins with...', 'a' => 'Orientation', 'b' => 'Resolution', 'c' => 'Reiteration', 'd' => 'Arguments', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Yesterday, we ___ the physics assignment before the deadline.', 'a' => 'submit', 'b' => 'submitted', 'c' => 'submitting', 'd' => 'submits', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Which verb form is irregular past tense (V2)?', 'a' => 'Walked', 'b' => 'Played', 'c' => 'Wrote', 'd' => 'Studied', 'kunci' => 'C', 'poin' => 25],
                    ['soal' => 'The social function of narrative text is to...', 'a' => 'Explain natural phenomena', 'b' => 'Entertain the readers', 'c' => 'Persuade buyers', 'd' => 'Describe steps in order', 'kunci' => 'B', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 9, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
                ['days_ago' => 2, 'akbar' => 'hadir', 'budi' => 'alpa',  'cat' => null],
            ],
        ],
        [
            'nama' => 'IPA / Fisika - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Hukum I Newton (Kelembaman / Inersia)',
                    'desc' => 'Video pembelajaran Yufid Edu tentang konsep kelembaman benda dan syarat kesetimbangan gaya Sigma F = 0.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=ej7RvBkcsls',
                    'done_akbar' => true,
                    'done_budi' => false,
                ],
                [
                    'p' => 2,
                    'judul' => 'Hukum II Newton & Analisis Percepatan Benda',
                    'desc' => 'Pembahasan hubungan gaya, massa, dan percepatan (F = m . a) pada bidang datar dan katrol bersama Edcent.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=rqaBf1lsTwQ',
                    'done_akbar' => false,
                    'done_budi' => false,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Laporan Praktikum Hukum II Newton & Gerak Lurus',
                'desc' => 'Laporkan hasil pengukuran percepatan benda bermassa 2 kg saat ditarik gaya 10 N.',
                'file' => 'tugas/c7e31c06e6e9f12a26f299afecf16699.pdf',
                'teks' => 'Berdasarkan rumus a = F / m, percepatan benda adalah 10 N / 2 kg = 5 m/s².',
                'score' => 82,
            ],
            'kuis_open' => [
                'judul' => 'Kuis Fisika : Hukum Newton & Dinamika Partikel',
                'desc' => 'Kerjakan soal pilihan ganda seputar Hukum I, II, III Newton serta gaya gesek.',
                'durasi' => 30,
                'questions' => [
                    ['soal' => 'Satuan SI untuk besaran gaya adalah...', 'a' => 'Joule', 'b' => 'Watt', 'c' => 'Newton', 'd' => 'Pascal', 'kunci' => 'C', 'poin' => 25],
                    ['soal' => 'Sebuah benda bermassa 4 kg diberi gaya 20 N. Percepatan benda adalah...', 'a' => '5 m/s²', 'b' => '80 m/s²', 'c' => '4 m/s²', 'd' => '16 m/s²', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Sifat benda untuk mempertahankan keadaan diam atau gerak lurus beraturan disebut...', 'a' => 'Impuls', 'b' => 'Inersia (Kelembaman)', 'c' => 'Momentum', 'd' => 'Gravitasi', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Pasangan gaya aksi-reaksi pada Hukum III Newton memiliki ciri...', 'a' => 'Bekerja pada benda yang sama', 'b' => 'Besar sama, arah sama', 'c' => 'Besar berbeda, berlawanan arah', 'd' => 'Besar sama, berlawanan arah, beda benda', 'kunci' => 'D', 'poin' => 25],
                ],
            ],
            'kuis_done' => [
                'judul' => 'Kuis Fisika : Kinematika Gerak Lurus',
                'desc' => 'Evaluasi GLB dan GLBB SMA.',
                'akbar_wrong' => 1, // 75
                'budi_wrong' => 1,  // 75
                'questions' => [
                    ['soal' => 'Gerak dengan kecepatan konstan dan percepatan nol disebut...', 'a' => 'GLB', 'b' => 'GLBB', 'c' => 'Gerak Melingkar', 'd' => 'Gerak Parabola', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Mobil bergerak 20 m/s selama 10 detik. Jarak tempuhnya adalah...', 'a' => '2 m', 'b' => '30 m', 'c' => '200 m', 'd' => '100 m', 'kunci' => 'C', 'poin' => 25],
                    ['soal' => 'Percepatan gravitasi standar dekat permukaan bumi sekitar...', 'a' => '5 m/s²', 'b' => '9,8 m/s²', 'c' => '15 m/s²', 'd' => '20 m/s²', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Satuan percepatan dalam SI adalah...', 'a' => 'm/s', 'b' => 'm/s²', 'c' => 'km/jam', 'd' => 's/m', 'kunci' => 'B', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => true,
            'absensi_history' => [
                ['days_ago' => 8, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
                ['days_ago' => 4, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'IPS - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Catatan Ringkas: Dinamika Ekonomi Makro & Perdagangan Internasional',
                    'desc' => "1. Pengertian Perdagangan Internasional:\nPertukaran barang dan jasa antarnegara atas dasar keunggulan komparatif (David Ricardo) dan keunggulan mutlak (Adam Smith).\n\n2. Faktor Pendorong:\n- Perbedaan sumber daya alam dan penguasaan IPTEK.\n- Efisiensi biaya produksi dan perluasan pasar.\n\n3. Instrumen Kebijakan:\nTarif bea masuk, kuota impor/ekspor, serta kerja sama ekonomi regional (ASEAN/AFTA).",
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => null,
                    'done_akbar' => true,
                    'done_budi' => false,
                ],
            ],
            'tugas_open' => [
                'judul' => 'Analisis Dampak Perdagangan Internasional terhadap UMKM Lokal',
                'desc' => 'Susunlah esai analisis 2 paragraf mengenai strategi UMKM Indonesia menghadapi pasar bebas ASEAN.',
                'file' => null,
                'deadline' => $inSevenDays,
            ],
            'kuis_open' => [
                'judul' => 'Kuis IPS : Ekonomi & Interaksi Sosial Global',
                'desc' => 'Evaluasi pemahaman konsep ekonomi makro, inflasi, dan perdagangan internasional.',
                'durasi' => 30,
                'questions' => [
                    ['soal' => 'Teori keunggulan komparatif dalam perdagangan internasional dikemukakan oleh...', 'a' => 'David Ricardo', 'b' => 'Karl Marx', 'c' => 'J.M. Keynes', 'd' => 'Irving Fisher', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Kebijakan pembatasan jumlah fisik barang yang boleh diimpor disebut...', 'a' => 'Subsidi', 'b' => 'Kuota Impor', 'c' => 'Dumping', 'd' => 'Embargo', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Lembaga negara yang berwenang menjaga stabilitas nilai rupiah di Indonesia adalah...', 'a' => 'BPS', 'b' => 'Bank Indonesia', 'c' => 'Kemenkeu', 'd' => 'Bappenas', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => ' Kerja sama ekonomi di kawasan Asia Tenggara berada di bawah naungan organisasi...', 'a' => 'UNI EROPA', 'b' => 'NAFTA', 'c' => 'ASEAN', 'd' => 'OPEC', 'kunci' => 'C', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => true,
            'absensi_history' => [
                ['days_ago' => 7, 'akbar' => 'hadir', 'budi' => 'izin', 'cat' => 'Mengikuti kegiatan OSIS tingkat kota'],
            ],
        ],
        [
            'nama' => 'Pendidikan Agama Islam - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Al-Qur\'an dan Hadits sebagai Pedoman Hidup',
                    'desc' => 'Video materi PAI SMA kelas 10-12 tentang kedudukan Al-Qur\'an, Hadits, dan Ijtihad sebagai sumber hukum Islam.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=NQ0tkN2nJwU',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
                [
                    'p' => 2,
                    'judul' => 'Menghiasi Diri dengan Akhlak Terpuji',
                    'desc' => 'Pembelajaran pengendalian diri (mujahadah an-nafs), husnuzhan, dan menjauhi sifat tercela.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=puwOQscDMSI',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Refleksi Penerapan Akhlak Mulia dalam Kehidupan Digital',
                'desc' => 'Jelaskan 3 adab bermedia sosial yang sesuai prinsip tabayyun dalam Islam.',
                'file' => null,
                'teks' => 'Melakukan verifikasi kebenaran berita sebelum menyebarkan, menjaga lisan/tulisan agar tidak ghibah, dan menghormati pendapat sesama.',
                'score' => 95,
            ],
            'kuis_done' => [
                'judul' => 'Kuis PAI : Sumber Hukum Islam & Akhlak Mahmudah',
                'desc' => 'Evaluasi materi Al-Qur\'an, Hadits, dan perilaku terpuji.',
                'akbar_wrong' => 0, // 100
                'budi_wrong' => 0,  // 100
                'questions' => [
                    ['soal' => 'Sumber hukum Islam yang paling utama adalah...', 'a' => 'Qiyas', 'b' => 'Al-Qur\'an', 'c' => 'Ijma\'', 'd' => 'Urf', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Sikap berbaik sangka kepada Allah dan sesama disebut...', 'a' => 'Husnuzhan', 'b' => 'Suudzan', 'c' => 'Takabur', 'd' => 'Ghadhab', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Menahan diri dari amarah dan hawa nafsu dikenal dengan...', 'a' => 'Hasad', 'b' => 'Mujahadah an-nafs', 'c' => 'Ria', 'd' => 'Israf', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Mengecek kebenaran informasi sebelum menyebarkannya disebut...', 'a' => 'Tawakal', 'b' => 'Ikhlas', 'c' => 'Tabayyun', 'd' => 'Qanaah', 'kunci' => 'C', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 6, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'Bahasa Jawa - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Unggah-Ungguh Basa & Budaya Jawa',
                    'desc' => 'Referensi literasi kebudayaan dan tingkatan tutur bahasa Jawa (Ngoko, Madya, Krama Alus) beserta tata krama berkomunikasi.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://id.wikipedia.org/wiki/Budaya_Jawa',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Dialog Pacelathon Basa Krama Inggil',
                'desc' => 'Susun percakapan singkat siswa dan guru menggunakan unggah-ungguh krama alus yang santun.',
                'file' => null,
                'teks' => 'Sugeng enjang Pak Guru, kepareng kula matur bilih tugas sampun kula kumpulaken.',
                'score' => 84,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Bahasa Jawa : Unggah-Ungguh & Sastra',
                'desc' => 'Penilaian pengetahuan tingkat tutur basa dan budaya Jawa.',
                'akbar_wrong' => 1, // 75
                'budi_wrong' => 1,  // 75
                'questions' => [
                    ['soal' => 'Tingkatan bahasa Jawa paling halus kepada orang tua/guru adalah...', 'a' => 'Ngoko Lugu', 'b' => 'Krama Inggil / Alus', 'c' => 'Ngoko Alus', 'd' => 'Basa Kasar', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Kata krama inggil dari "makan" adalah...', 'a' => 'Nedha', 'b' => 'Dhahar', 'c' => 'Mangan', 'd' => 'Ngunjuk', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Kata "minum" dalam basa krama inggil disebut...', 'a' => 'Ngunjuk', 'b' => 'Ngombe', 'c' => 'Sare', 'd' => 'Tindak', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Puisi tradisional Jawa yang terikat guru gatra, guru wilangan, guru lagu disebut...', 'a' => 'Geguritan', 'b' => 'Tembang Macapat', 'c' => 'Parikan', 'd' => 'Cangkriman', 'kunci' => 'B', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 11, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'Seni Budaya - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Unsur Visual & Klasifikasi Seni Rupa Nusantara',
                    'desc' => 'Materi pengantar unsur titik, garis, warna, tekstur, serta pembagian seni rupa 2D/3D murni dan terapan.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://id.wikipedia.org/wiki/Seni_rupa',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Apresiasi Karya Seni Rupa Dua & Tiga Dimensi',
                'desc' => 'Bandingkan nilai estetika karya seni rupa murni dan terapan di Indonesia.',
                'file' => null,
                'teks' => 'Seni rupa murni mengutamakan ekspresi estetika (lukisan/patung), sedangkan seni terapan memadukan keindahan dan fungsi pakai (batik, keramik, kriya).',
                'score' => 90,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Seni Budaya : Prinsip & Aliran Seni Rupa',
                'desc' => 'Evaluasi unsur dan prinsip seni rupa.',
                'akbar_wrong' => 0, // 100
                'budi_wrong' => 0,  // 100
                'questions' => [
                    ['soal' => 'Karya seni rupa yang memiliki ukuran panjang, lebar, dan tinggi/volume adalah...', 'a' => '2 Dimensi', 'b' => '3 Dimensi', 'c' => 'Seni Grafis', 'd' => 'Seni Ilustrasi', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Batik, keramik, dan ukiran mebel termasuk ke dalam seni rupa...', 'a' => 'Murni', 'b' => 'Terapan', 'c' => 'Abstrak', 'd' => 'Kontemporer', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Warna primer terdiri dari...', 'a' => 'Merah, Kuning, Biru', 'b' => 'Hijau, Ungu, Oranye', 'c' => 'Hitam, Putih, Abu', 'd' => 'Biru, Hijau, Cokelat', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Tokoh pelukis yang mempopulerkan istilah seni rupa di Indonesia adalah...', 'a' => 'Raden Saleh', 'b' => 'S. Sudjojono', 'c' => 'Affandi', 'd' => 'Basuki Abdullah', 'kunci' => 'B', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 13, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'Informatika / TIK - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Algoritma & Berpikir Komputasional',
                    'desc' => 'Memahami definisi, ciri keterbatasan & kepastian algoritma serta langkah sistematis pemecahan masalah komputer.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://id.wikipedia.org/wiki/Algoritma',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
                [
                    'p' => 2,
                    'judul' => 'Arsitektur & Topologi Jaringan Komputer',
                    'desc' => 'Mengenal komunikasi client-server, klasifikasi jaringan LAN/MAN/WAN, serta protokol TCP/IP dan keamanan jaringan.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://id.wikipedia.org/wiki/Jaringan_komputer',
                    'done_akbar' => true,
                    'done_budi' => false,
                ],
                [
                    'p' => 3,
                    'judul' => 'Modul Praktikum Basis Data & Web LMS (PDF)',
                    'desc' => 'Panduan PDF arsitektur relasional database dan integrasi API web.',
                    'tipe' => 'file',
                    'file' => 'materi/45868871430c816ca71a59b1530df6a8.pdf',
                    'link' => null,
                    'done_akbar' => false,
                    'done_budi' => false,
                ],
            ],
            'tugas_open' => [
                'judul' => 'Perancangan Flowchart Sistem Login Pengguna',
                'desc' => 'Buatlah pseudocode dan alur flowchart verifikasi kode dan password pada sistem informasi sekolah.',
                'file' => null,
                'deadline' => $inSevenDays,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Informatika : Algoritma & Jaringan Komputer',
                'desc' => 'Evaluasi pemikiran komputasional dan dasar jaringan komputer.',
                'akbar_wrong' => 0, // 100
                'budi_wrong' => 1,  // 75
                'questions' => [
                    ['soal' => 'Istilah algoritma berasal dari nama matematikawan Muslim terkenal yaitu...', 'a' => 'Ibnu Sina', 'b' => 'Al-Khwarizmi', 'c' => 'Al-Farabi', 'd' => 'Al-Biruni', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Jaringan komputer yang mencakup area satu gedung atau sekolah disebut...', 'a' => 'WAN', 'b' => 'MAN', 'c' => 'LAN', 'd' => 'PAN', 'kunci' => 'C', 'poin' => 25],
                    ['soal' => 'Dalam arsitektur jaringan, pihak yang menyediakan layanan disebut...', 'a' => 'Client', 'b' => 'Server', 'c' => 'Switch', 'd' => 'Modem', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Protokol standar untuk mengamankan komunikasi halaman web terenkripsi adalah...', 'a' => 'HTTP', 'b' => 'FTP', 'c' => 'HTTPS', 'd' => 'TELNET', 'kunci' => 'C', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => true,
            'absensi_history' => [
                ['days_ago' => 5, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],

        // --- TAHUN AJARAN 2026/2027 SEMESTER GENAP (PREVIEW) ---
        [
            'nama' => 'Matematika Peminatan UTBK - Kelas XII IPA 1',
            'ta' => $ta2026,
            'semester' => 'genap',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Persiapan Penalaran Matematika UTBK-SNBT',
                    'desc' => 'Latihan pemodelan fungsi eksponen & persamaan trigonometri tingkat lanjut.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=dCYUY3lhaik',
                    'done_akbar' => true,
                    'done_budi' => false,
                ],
            ],
            'tugas_open' => [
                'judul' => 'Try Out Mandiri Penalaran Matematika Paket 1',
                'desc' => 'Kerjakan paket latihan penalaran kuantitatif untuk persiapan ujian akhir SMA.',
                'file' => null,
                'deadline' => $inFourteenDays,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Try Out Matematika Genap',
                'desc' => 'Evaluasi penalaran matematika semester genap.',
                'akbar_wrong' => 1,
                'budi_wrong' => 1,
                'questions' => [
                    ['soal' => 'Jika 2ˣ = 16, maka x + 3 = ...', 'a' => '7', 'b' => '4', 'c' => '8', 'd' => '5', 'kunci' => 'A', 'poin' => 50],
                    ['soal' => 'Nilai cos(0°) adalah...', 'a' => '0', 'b' => '1', 'c' => '-1', 'd' => '1/2', 'kunci' => 'B', 'poin' => 50],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 1, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],

        // --- TAHUN AJARAN 2025/2026 (NONAKTIF - KELAS XI IPA 1) ---
        [
            'nama' => 'Matematika - Kelas XI IPA 1',
            'ta' => $ta2025,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Fungsi Eksponen & Grafik Pertumbuhan',
                    'desc' => 'Materi kelas XI fungsi eksponen oleh FLASH MATEMATIKA.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=O8Cw4OCM6Vg',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Tugas Matriks & Transformasi Geometri',
                'desc' => 'Arsip tugas semester ganjil 2025/2026.',
                'file' => null,
                'teks' => 'Determinan matriks 2x2 adalah ad - bc.',
                'score' => 85,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Akhir Semester XI - Matematika 2025/2026',
                'desc' => 'Rekap evaluasi semester ganjil XI 2025/2026.',
                'akbar_wrong' => 1,
                'budi_wrong' => 0,
                'questions' => [
                    ['soal' => 'Determinan [[2,1],[3,4]] adalah...', 'a' => '5', 'b' => '11', 'c' => '8', 'd' => '2', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Turunan pertama f(x)=3x² adalah...', 'a' => '3x', 'b' => '6x', 'c' => '6', 'd' => 'x²', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Nilai log₁₀(100) = ...', 'a' => '1', 'b' => '2', 'c' => '10', 'd' => '100', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Gradien garis y = 4x - 7 adalah...', 'a' => '-7', 'b' => '4', 'c' => '7', 'd' => '1', 'kunci' => 'B', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 200, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'IPA / Fisika - Kelas XI IPA 1',
            'ta' => $ta2025,
            'semester' => 'genap',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Dinamika Gerak & Hukum II Newton',
                    'desc' => 'Arsip video fisika dinamika gerak.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=rqaBf1lsTwQ',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Laporan Termodinamika XI IPA',
                'desc' => 'Arsip laporan praktikum fisika 2025/2026.',
                'file' => null,
                'teks' => 'Usaha pada proses isobarik W = P * delta V.',
                'score' => 88,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Fisika XI Genap 2025/2026',
                'desc' => 'Ujian kompetensi fluida dan termodinamika.',
                'akbar_wrong' => 0,
                'budi_wrong' => 1,
                'questions' => [
                    ['soal' => 'Tekanan hidrostatis dirumuskan sebagai...', 'a' => 'ρ.g.h', 'b' => 'm.g.h', 'c' => 'F.s', 'd' => 'm.v', 'kunci' => 'A', 'poin' => 50],
                    ['soal' => 'Satuan suhu mutlak SI adalah...', 'a' => 'Celcius', 'b' => 'Kelvin', 'c' => 'Fahrenheit', 'd' => 'Reamur', 'kunci' => 'B', 'poin' => 50],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 120, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],

        // --- TAHUN AJARAN 2024/2025 (NONAKTIF - KELAS XI AWAL / X LANJUT) ---
        [
            'nama' => 'Bahasa Indonesia - Kelas XI IPA 3',
            'ta' => $ta2024,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Teks Prosedur & Eksposisi Lanjut',
                    'desc' => 'Arsip materi Bahasa Indonesia 2024/2025.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=9RrrgXPHGJk',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Menulis Teks Prosedur Kompleks',
                'desc' => 'Arsip tugas Bahasa Indonesia TA 2024/2025.',
                'file' => null,
                'teks' => 'Teks prosedur terdiri dari tujuan, alat/bahan, dan langkah-langkah sistematis.',
                'score' => 86,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Bahasa Indonesia TA 2024/2025',
                'desc' => 'Evaluasi akhir TA 2024/2025.',
                'akbar_wrong' => 0,
                'budi_wrong' => 0,
                'questions' => [
                    ['soal' => 'Ciri kalimat imperatif adalah...', 'a' => 'Menanyakan informasi', 'b' => 'Memerintah / meminta melakukan tindakan', 'c' => 'Menyatakan keraguan', 'd' => 'Menceritakan masa lalu', 'kunci' => 'B', 'poin' => 50],
                    ['soal' => 'Struktur penutup teks eksposisi adalah...', 'a' => 'Penegasan Ulang', 'b' => 'Orientasi', 'c' => 'Klimaks', 'd' => 'Komplikasi', 'kunci' => 'A', 'poin' => 50],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 450, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],

        // --- TAHUN AJARAN 2023/2024 (NONAKTIF - KELAS X IPA 1) ---
        [
            'nama' => 'Matematika Wajib - Kelas X IPA 1',
            'ta' => $ta2023,
            'semester' => 'ganjil',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Eksponen & Logaritma Kelas X Kurikulum Merdeka',
                    'desc' => 'Video m4th-lab tentang bilangan berpangkat dan fungsi eksponen kelas 10 SMA.',
                    'tipe' => 'video',
                    'file' => null,
                    'link' => 'https://www.youtube.com/watch?v=fj4B6etl8zs',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Latihan Persamaan Linear & Nilai Mutlak Kelas X',
                'desc' => 'Arsip tugas Kelas X IPA 1 tahun ajaran 2023/2024.',
                'file' => null,
                'teks' => 'Himpunan penyelesaian |2x - 4| = 6 adalah {-1, 5}.',
                'score' => 82,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Matematika Kelas X - TA 2023/2024',
                'desc' => 'Evaluasi awal masuk SMA Kelas X.',
                'akbar_wrong' => 1, // 50? tunggu buat 4 soal agar 75
                'budi_wrong' => 1,
                'questions' => [
                    ['soal' => 'Himpunan penyelesaian 2x + 3 = 11 adalah...', 'a' => '4', 'b' => '3', 'c' => '5', 'd' => '7', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Nilai |-7| adalah...', 'a' => '-7', 'b' => '7', 'c' => '0', 'd' => '1', 'kunci' => 'B', 'poin' => 25],
                    ['soal' => 'Hasil dari 3² x 3³ adalah...', 'a' => '3⁵', 'b' => '3⁶', 'c' => '9⁵', 'd' => '6⁵', 'kunci' => 'A', 'poin' => 25],
                    ['soal' => 'Akar kuadrat dari 144 adalah...', 'a' => '11', 'b' => '12', 'c' => '13', 'd' => '14', 'kunci' => 'B', 'poin' => 25],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 800, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
        [
            'nama' => 'Informatika - Kelas X IPA 1',
            'ta' => $ta2023,
            'semester' => 'genap',
            'materi' => [
                [
                    'p' => 1,
                    'judul' => 'Pengantar Berpikir Komputasional & Algoritma',
                    'desc' => 'Referensi Kurikulum Merdeka Informatika Kelas X SMA.',
                    'tipe' => 'teks',
                    'file' => null,
                    'link' => 'https://id.wikipedia.org/wiki/Algoritma',
                    'done_akbar' => true,
                    'done_budi' => true,
                ],
            ],
            'tugas_done' => [
                'judul' => 'Praktikum Flowchart Dasar Kelas X',
                'desc' => 'Arsip praktikum Informatika Kelas X TA 2023/2024.',
                'file' => null,
                'teks' => 'Simbol belah ketupat digunakan untuk percabangan kondisi (decision).',
                'score' => 90,
            ],
            'kuis_done' => [
                'judul' => 'Kuis Informatika Kelas X - TA 2023/2024',
                'desc' => 'Ujian kompetensi dasar Informatika X.',
                'akbar_wrong' => 0,
                'budi_wrong' => 0,
                'questions' => [
                    ['soal' => 'Empat pilar berpikir komputasional meliputi dekomposisi, pengenalan pola, abstraksi, dan...', 'a' => 'Algoritma', 'b' => 'Kompilasi', 'c' => 'Enkripsi', 'd' => 'Rendering', 'kunci' => 'A', 'poin' => 50],
                    ['soal' => 'Perangkat keras otak pemrosesan komputer adalah...', 'a' => 'RAM', 'b' => 'CPU', 'c' => 'SSD', 'd' => 'GPU', 'kunci' => 'B', 'poin' => 50],
                ],
            ],
            'absensi_open_today' => false,
            'absensi_history' => [
                ['days_ago' => 700, 'akbar' => 'hadir', 'budi' => 'hadir', 'cat' => null],
            ],
        ],
    ];

    foreach ($classesSpec as $spec) {
        $idPengajar = $resolveTeacherId($spec['nama']);
        $idKelas = ensureKelas($db, $spec['nama'], $spec['ta'], $spec['semester']);
        $db->prepare('DELETE FROM kelas_pengajar WHERE id_kelas = :k AND id_pengajar <> :p')
           ->execute([':k' => $idKelas, ':p' => $idPengajar]);
        ensureKelasPengajar($db, $idKelas, $idPengajar);
        ensureKelasSiswa($db, $idKelas, $idAkbar);
        ensureKelasSiswa($db, $idKelas, $idBudi);

        foreach ($spec['materi'] as $m) {
            $idMateri = ensureMateri(
                $db,
                $idKelas,
                $idPengajar,
                $m['p'],
                $m['judul'],
                $m['desc'],
                $m['tipe'],
                $m['file'],
                $m['link'],
                $tenDaysAgo
            );
            if (!empty($m['done_akbar'])) {
                ensureMateriSelesai($db, $idMateri, $idAkbar, $fiveDaysAgo);
            }
            if (!empty($m['done_budi'])) {
                ensureMateriSelesai($db, $idMateri, $idBudi, $fiveDaysAgo);
            }
        }

        if (!empty($spec['tugas_open'])) {
            $to = $spec['tugas_open'];
            ensureTugas(
                $db,
                $idKelas,
                $idPengajar,
                $to['judul'],
                $to['desc'],
                $to['file'],
                $twoDaysAgo,
                $to['deadline'],
                'terbuka'
            );
        }

        if (!empty($spec['tugas_done'])) {
            $td = $spec['tugas_done'];
            $pastDeadline = $now->modify('-1 day')->format('Y-m-d 23:59:00');
            $idTugasDone = ensureTugas(
                $db,
                $idKelas,
                $idPengajar,
                $td['judul'],
                $td['desc'],
                $td['file'],
                $tenDaysAgo,
                $pastDeadline,
                'terbuka'
            );
            ensurePengumpulanTugas($db, $idTugasDone, $idAkbar, $td['file'], $td['teks'], $fiveDaysAgo);
            ensurePengumpulanTugas($db, $idTugasDone, $idBudi, $td['file'], $td['teks'], $fiveDaysAgo);
        }

        if (!empty($spec['kuis_open'])) {
            $ko = $spec['kuis_open'];
            ensureKuisWithQuestions(
                $db,
                $idKelas,
                $idPengajar,
                $ko['judul'],
                $ko['desc'],
                $twoDaysAgo,
                $inFourteenDays,
                $ko['durasi'],
                'terbit',
                $ko['questions']
            );
        }

        if (!empty($spec['kuis_done'])) {
            $kd = $spec['kuis_done'];
            $pastStart = $now->modify('-6 days')->format('Y-m-d 08:00:00');
            $pastEnd = $now->modify('-4 days')->format('Y-m-d 23:59:00');
            $quizRes = ensureKuisWithQuestions(
                $db,
                $idKelas,
                $idPengajar,
                $kd['judul'],
                $kd['desc'],
                $pastStart,
                $pastEnd,
                30,
                'terbit',
                $kd['questions']
            );
            ensureCompletedAttempt($db, $quizRes['id_kuis'], $quizRes['soal'], $idAkbar, $kd['akbar_wrong'], $pastStart, $fiveDaysAgo);
            ensureCompletedAttempt($db, $quizRes['id_kuis'], $quizRes['soal'], $idBudi, $kd['budi_wrong'], $pastStart, $fiveDaysAgo);
        }

        if (!empty($spec['absensi_open_today'])) {
            ensureAbsensiAndAttendance(
                $db,
                $idKelas,
                $idPengajar,
                $todayStr,
                $openAbsenStart,
                $openAbsenEnd,
                'terbuka',
                'siswa',
                []
            );
        }

        foreach ($spec['absensi_history'] as $ah) {
            $dt = $now->modify('-' . (int) $ah['days_ago'] . ' days');
            $tgl = $dt->format('Y-m-d');
            $wb = $dt->format('Y-m-d 07:30:00');
            $wt = $dt->format('Y-m-d 09:00:00');
            ensureAbsensiAndAttendance(
                $db,
                $idKelas,
                $idPengajar,
                $tgl,
                $wb,
                $wt,
                'tertutup',
                'siswa',
                [
                    $idAkbar => [
                        'status' => $ah['akbar'],
                        'waktu' => $dt->format('Y-m-d 07:45:00'),
                        'catatan' => $ah['akbar'] === 'izin' ? $ah['cat'] : null,
                    ],
                    $idBudi => [
                        'status' => $ah['budi'],
                        'waktu' => $dt->format('Y-m-d 07:50:00'),
                        'catatan' => $ah['budi'] === 'izin' ? $ah['cat'] : null,
                    ],
                ]
            );
        }
    }

    $db->commit();

    echo "Seeder SMA & sinkronisasi 3-role selesai dengan sukses!\n";
    echo "- Admin Sim : kode = 7700, pass = 1234, id_admin = {$idAdminSim}, email = admin.sekolah@lms.sch.id\n";
    echo "- Ibu Nur   : kode = 4400, pass = 1234, id_pengajar = {$idIbuNur} (Guru IPA)\n";
    echo "- Ibu Nia   : kode = 4401, pass = 1234, id_pengajar = {$idIbuNia} (Guru IPS)\n";
    echo "- Pak Ito   : kode = 4402, pass = 1234, id_pengajar = {$idPakIto} (Guru Matematika)\n";
    echo "- Akbar     : kode = 3300, pass = 1234, id_siswa = {$idAkbar}, email = maxakbar19@gmail.com\n";
    echo "- Budi      : kode = 3301, pass = 1234, id_siswa = {$idBudi}, email = budisansss@gmail.com\n";
    echo "- Tahun Ajaran IDs: 2023/2024={$ta2023}, 2024/2025={$ta2024}, 2025/2026={$ta2025}, 2026/2027={$ta2026} (aktif)\n";
} catch (Throwable $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    fwrite(STDERR, "Seeder error: " . $e->getMessage() . "\n");
    exit(1);
}
