<?php
/**
 * Suite Pengujian Otomatis End-to-End & Keamanan LMS SMA (Pure PHP).
 * Mengikuti pola Arrange-Act-Assert untuk kasus normal, kasus batas (boundary),
 * dan kasus error pada Admin, Pengajar, dan Siswa.
 *
 * Cara menjalankan (pastikan XAMPP Apache & MySQL aktif):
 *   /Applications/XAMPP/xamppfiles/bin/php tests/run_tests.php
 */

declare(strict_types=1);

$baseUrl = rtrim(getenv('LMS_BASE_URL') ?: 'http://localhost/LMS', '/');
const TURNSTILE_TEST_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

$passed = 0;
$failed = 0;
$cookieFiles = [];

function createCookieJar(): string
{
    global $cookieFiles;
    $path = tempnam(sys_get_temp_dir(), 'lms_test_cookie_');
    $cookieFiles[] = $path;
    return $path;
}

register_shutdown_function(static function () use (&$cookieFiles): void {
    foreach ($cookieFiles as $file) {
        if (is_file($file)) {
            @unlink($file);
        }
    }
});

function httpRequest(string $method, string $path, ?string $cookieFile = null, ?array $jsonBody = null): array
{
    global $baseUrl;
    $url = $baseUrl . '/' . ltrim($path, '/');
    $ch = curl_init($url);

    $headers = [];
    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => strtoupper($method),
        CURLOPT_TIMEOUT        => 10,
        CURLOPT_FOLLOWLOCATION => false,
    ];

    if ($cookieFile !== null) {
        $options[CURLOPT_COOKIEJAR] = $cookieFile;
        $options[CURLOPT_COOKIEFILE] = $cookieFile;
    }

    if ($jsonBody !== null) {
        $payload = json_encode($jsonBody, JSON_UNESCAPED_UNICODE);
        $options[CURLOPT_POSTFIELDS] = $payload;
        $headers[] = 'Content-Type: application/json';
    }

    if (!empty($headers)) {
        $options[CURLOPT_HTTPHEADER] = $headers;
    }

    curl_setopt_array($ch, $options);
    $raw = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);

    if ($raw === false) {
        return [$status, ['_curl_error' => $err]];
    }

    $decoded = json_decode($raw, true);
    return [$status, is_array($decoded) ? $decoded : $raw];
}

function loginAs(string $kode, string $password): array
{
    $jar = createCookieJar();
    [$status, $payload] = httpRequest('POST', 'backend/api/auth/login.php', $jar, [
        'kode'         => $kode,
        'password'     => $password,
        'captchaToken' => TURNSTILE_TEST_TOKEN,
    ]);
    return [$jar, $status, $payload];
}

function runTest(string $name, callable $fn): void
{
    global $passed, $failed;
    try {
        $fn();
        $passed++;
        echo "[PASS] {$name}\n";
    } catch (Throwable $e) {
        $failed++;
        fwrite(STDERR, "[FAIL] {$name}: {$e->getMessage()}\n");
    }
}

function assertTrue(bool $cond, string $msg): void
{
    if (!$cond) {
        throw new RuntimeException($msg);
    }
}

function assertEqual($expected, $actual, string $msg): void
{
    if ($expected !== $actual) {
        throw new RuntimeException($msg . ' (expected=' . var_export($expected, true) . ', actual=' . var_export($actual, true) . ')');
    }
}

// 1. Seluruh halaman HTML dapat diakses (200 OK)
runTest('01_semua_halaman_html_dapat_diakses', static function (): void {
    $rootDir = dirname(__DIR__);
    $frontendDir = $rootDir . DIRECTORY_SEPARATOR . 'frontend';
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($frontendDir));
    $htmlCount = 0;

    foreach ($it as $file) {
        if ($file->isFile() && strtolower($file->getExtension()) === 'html') {
            $htmlCount++;
            $rel = str_replace($rootDir . DIRECTORY_SEPARATOR, '', $file->getPathname());
            $rel = str_replace(DIRECTORY_SEPARATOR, '/', $rel);
            [$status] = httpRequest('GET', $rel);
            assertEqual(200, $status, "Halaman gagal dimuat: {$rel}");
        }
    }
    assertTrue($htmlCount >= 30, "Jumlah halaman HTML kurang dari 30: {$htmlCount}");
});

// 2. Akses tanpa login ditolak 401
runTest('02_akses_tanpa_login_ditolak_401', static function (): void {
    $endpoints = [
        'backend/api/admin/dashboard/stats.php',
        'backend/api/pengajar/kelas/list.php',
        'backend/api/siswa/kelas/list.php',
        'backend/api/profil/get.php',
    ];
    foreach ($endpoints as $ep) {
        [$status, $payload] = httpRequest('GET', $ep);
        assertEqual(401, $status, "Seharusnya 401 pada {$ep}");
        assertTrue(is_array($payload) && ($payload['success'] ?? true) === false, "Payload invalid pada {$ep}");
    }
});

// 3. Login kode/password salah ditolak seragam 401
runTest('03_login_salah_ditolak_seragam_401', static function (): void {
    [, $status, $payload] = loginAs('9999', 'salah123');
    assertEqual(401, $status, 'Status harus 401');
    assertEqual('Kode atau password salah.', $payload['message'] ?? '', 'Pesan login gagal harus seragam');
});

// 4. Kasus batas: password kurang dari 4 karakter ditolak 400
runTest('04_login_password_kurang_dari_batas_ditolak_400', static function (): void {
    [, $status, $payload] = loginAs('3300', '123');
    assertEqual(400, $status, 'Status harus 400');
    assertTrue(($payload['success'] ?? true) === false, 'Harus gagal');
});

// 5. Kontrol akses lintas role (RBAC) ditolak 403
runTest('05_kontrol_akses_lintas_role_ditolak_403', static function (): void {
    [$siswaJar, $stS] = loginAs('3300', '1234');
    [$guruJar, $stG] = loginAs('4400', '1234');
    assertEqual(200, $stS, 'Login siswa gagal');
    assertEqual(200, $stG, 'Login pengajar gagal');

    [$st1] = httpRequest('GET', 'backend/api/admin/dashboard/stats.php', $siswaJar);
    [$st2] = httpRequest('GET', 'backend/api/pengajar/materi/list.php', $siswaJar);
    [$st3] = httpRequest('GET', 'backend/api/admin/kelas/list.php', $guruJar);

    assertEqual(403, $st1, 'Siswa akses admin harus 403');
    assertEqual(403, $st2, 'Siswa akses pengajar harus 403');
    assertEqual(403, $st3, 'Pengajar akses admin harus 403');
});

// 6. Parameter injeksi SQL ditolak aman tanpa bocor detail SQL
runTest('06_parameter_injeksi_sql_ditolak_aman', static function (): void {
    [$guruJar, $stG] = loginAs('4400', '1234');
    assertEqual(200, $stG, 'Login pengajar gagal');

    [$status, $payload] = httpRequest(
        'GET',
        'backend/api/pengajar/absensi/list.php?id_kelas=' . rawurlencode('1 OR 1=1'),
        $guruJar
    );
    assertTrue(in_array($status, [400, 403], true), "Status harus 400/403, didapat {$status}");
    assertTrue(stripos(json_encode($payload), 'SQL') === false, 'Pesan error tidak boleh membocorkan detail SQL');
});

// 7. Sinkronisasi data 3 role (Admin 7700 -> Ibu Nur Siti 4400 -> Akbar 3300 & Budi 3301)
runTest('07_sinkronisasi_data_admin_pengajar_siswa', static function (): void {
    [$adminJar, $stA] = loginAs('7700', '1234');
    [$guruJar, $stG] = loginAs('4400', '1234');
    [$guruNiaJar] = loginAs('4401', '1234');
    [$guruItoJar] = loginAs('4402', '1234');
    [$akbarJar, $stAk] = loginAs('3300', '1234');
    [$budiJar, $stBu] = loginAs('3301', '1234');
    assertEqual([200, 200, 200, 200], [$stA, $stG, $stAk, $stBu], 'Keempat akun simulasi harus login 200 OK');

    [, $stats] = httpRequest('GET', 'backend/api/admin/dashboard/stats.php', $adminJar);
    assertTrue((int) ($stats['data']['total_kelas'] ?? 0) >= 16, 'Total kelas admin minimal 16');

    $totalKelasGuru = 0;
    foreach ([$guruJar, $guruNiaJar, $guruItoJar] as $gj) {
        [, $gk] = httpRequest('GET', 'backend/api/pengajar/kelas/list.php', $gj);
        $n = count($gk['data'] ?? []);
        assertTrue($n > 0, 'Setiap guru (Nur, Nia, Ito) harus mengampu minimal 1 kelas');
        $totalKelasGuru += $n;
    }
    assertTrue($totalKelasGuru === 9, 'Tiga guru bersama harus mengampu tepat 9 kelas (3 jenjang x 3 mapel)');

    foreach (['Akbar' => $akbarJar, 'Budi' => $budiJar] as $nama => $jar) {
        [, $sk] = httpRequest('GET', 'backend/api/siswa/kelas/list.php', $jar);
        [, $sa] = httpRequest('GET', 'backend/api/siswa/absensi/list.php', $jar);
        [, $sr] = httpRequest('GET', 'backend/api/siswa/report.php?id_tahun_ajaran=all', $jar);

        assertEqual(9, count($sk['data'] ?? []), "{$nama} harus terdaftar di 9 kelas");
        assertTrue(count($sa['data'] ?? []) >= 9, "{$nama} harus memiliki riwayat presensi lengkap");
        assertEqual(9, count($sr['data']['capaian_mapel'] ?? []), "{$nama} harus memiliki 9 mapel di report");
    }
});

// 8. Modul Ubah Password Langsung (Kasus Negatif, Batas, dan Normal)
runTest('08_ubah_password_langsung_validasi_dan_bcrypt', static function (): void {
    [$jar, $st] = loginAs('3301', '1234');
    assertEqual(200, $st, 'Login Budi gagal');

    // Kasus negatif: password lama salah
    [$stWrong] = httpRequest('POST', 'backend/api/profil/change_password.php', $jar, [
        'password_lama' => 'salah999',
        'password_baru' => 'BaruAman2026',
        'konfirmasi_password' => 'BaruAman2026',
    ]);
    assertEqual(400, $stWrong, 'Password lama salah harus ditolak 400');

    // Kasus batas: password baru < 8 karakter
    [$stShort] = httpRequest('POST', 'backend/api/profil/change_password.php', $jar, [
        'password_lama' => '1234',
        'password_baru' => '1234567',
        'konfirmasi_password' => '1234567',
    ]);
    assertEqual(400, $stShort, 'Password < 8 karakter harus ditolak 400');

    // Kasus normal: ubah password lalu kembalikan ke 1234 agar data simulasi tetap utuh
    [$stOk] = httpRequest('POST', 'backend/api/profil/change_password.php', $jar, [
        'password_lama' => '1234',
        'password_baru' => 'BaruAman2026',
        'konfirmasi_password' => 'BaruAman2026',
    ]);
    assertEqual(200, $stOk, 'Ubah password valid harus 200');

    [, $stNewLogin] = loginAs('3301', 'BaruAman2026');
    assertEqual(200, $stNewLogin, 'Login dengan password baru harus berhasil');

    // Kembalikan hash 1234 via seeder helper / PDO langsung
    require_once dirname(__DIR__) . '/backend/config/database.php';
    $db = (new Database())->getConnection();
    $db->prepare('UPDATE siswa SET password = :p WHERE kode_siswa = :k')
       ->execute([':p' => password_hash('1234', PASSWORD_BCRYPT), ':k' => '3301']);
});

// 9. Centralized Auto-Suggestion API & Hybrid Search LIKE Escaping
runTest('09_auto_suggestion_api_dan_hybrid_search_aman', static function (): void {
    [$guruJar, $stG] = loginAs('4400', '1234');
    [$siswaJar, $stS] = loginAs('3300', '1234');
    [$guruItoJar] = loginAs('4402', '1234');
    assertEqual([200, 200], [$stG, $stS], 'Login pengajar/siswa gagal');

    // Batas < 2 karakter -> array kosong
    [$stMin, $resMin] = httpRequest('GET', 'backend/api/common/suggest.php?type=tugas&q=a', $guruJar);
    assertEqual(200, $stMin, 'Suggest < 2 char harus 200');
    assertEqual([], $resMin['data'] ?? null, 'Suggest < 2 char harus kosong');

    // Normal: minimal 2 karakter
    [$stNorm, $resNorm] = httpRequest('GET', 'backend/api/common/suggest.php?type=materi&q=Ma', $siswaJar);
    assertEqual(200, $stNorm, 'Suggest materi normal harus 200');
    assertTrue(count($resNorm['data'] ?? []) >= 1, 'Suggest materi harus mengembalikan saran');

    // Negatif: wildcard % tidak boleh bocor seluruh baris & > 100 char ditolak 400
    [$stWild, $resWild] = httpRequest('GET', 'backend/api/common/suggest.php?type=tugas&q=' . rawurlencode('%%'), $guruJar);
    assertEqual(200, $stWild, 'Wildcard escaped harus 200');
    assertEqual([], $resWild['data'] ?? null, 'Input %% yang di-escape harus menghasilkan array kosong');

    [$stLong] = httpRequest('GET', 'backend/api/common/suggest.php?type=tugas&q=' . str_repeat('x', 101), $guruJar);
    assertEqual(400, $stLong, 'Kata kunci > 100 char harus 400');

    // RBAC: siswa dilarang akses suggest pengajar
    [$stForb] = httpRequest('GET', 'backend/api/common/suggest.php?type=pengajar&q=Nur', $siswaJar);
    assertEqual(403, $stForb, 'Siswa akses suggest pengajar harus 403');

    // Pencarian tugas pengajar (?q=)
    [$stSearchTugas, $resSearchTugas] = httpRequest('GET', 'backend/api/pengajar/tugas/list.php?q=Latihan', $guruItoJar);
    assertEqual(200, $stSearchTugas, 'Search tugas pengajar harus 200');
    assertTrue(count($resSearchTugas['data'] ?? []) >= 1, 'Search tugas pengajar harus menemukan hasil');
});

// 10. Soft Delete, Recovery, Audit Trail & Pencegahan Hapus Diri Sendiri
runTest('10_soft_delete_recovery_dan_audit_trail_admin', static function (): void {
    [$adminJar, $stA, $adminPayload] = loginAs('7700', '1234');
    assertEqual(200, $stA, 'Login admin gagal');
    $adminId = (int) ($adminPayload['session']['id'] ?? 0);

    // Negatif: Admin tidak boleh hapus diri sendiri
    [$stSelf] = httpRequest('POST', 'backend/api/admin/users/delete.php', $adminJar, [
        'role' => 'admin',
        'id'   => $adminId,
    ]);
    assertEqual(400, $stSelf, 'Admin hapus diri sendiri harus ditolak 400');

    // Ambil ID Budi Santoso (memiliki relasi -> wajib Soft Delete)
    [, $siswaRes] = httpRequest('GET', 'backend/api/admin/siswa/list.php?q=3301', $adminJar);
    $budiId = (int) ($siswaRes['data'][0]['id_siswa'] ?? 0);
    assertTrue($budiId > 0, 'Budi Santoso harus ditemukan');

    [$stDel, $delRes] = httpRequest('POST', 'backend/api/admin/users/delete.php', $adminJar, [
        'role' => 'siswa',
        'id'   => $budiId,
        'mode' => 'conditional',
    ]);
    assertEqual(200, $stDel, 'Soft delete Budi harus 200');
    assertEqual('soft', $delRes['data']['mode'] ?? '', 'Budi punya relasi sehingga wajib mode soft');

    // Akun Soft Deleted tidak boleh bisa login (403)
    [, $stBlocked] = loginAs('3301', '1234');
    assertEqual(403, $stBlocked, 'Akun nonaktif harus ditolak 403 saat login');

    // Cek muncul di daftar recovery & audit trail
    [$stRec, $recRes] = httpRequest('GET', 'backend/api/admin/users/deleted.php', $adminJar);
    assertEqual(200, $stRec, 'Endpoint deleted.php harus 200');
    assertTrue(count($recRes['data']['deleted_users'] ?? []) >= 1, 'Daftar akun nonaktif harus terisi');
    assertTrue(count($recRes['data']['audit_logs'] ?? []) >= 1, 'Audit trail harus mencatat aksi');

    // Pulihkan kembali akun Budi
    [$stRest] = httpRequest('POST', 'backend/api/admin/users/restore.php', $adminJar, [
        'role' => 'siswa',
        'id'   => $budiId,
    ]);
    assertEqual(200, $stRest, 'Restore Budi harus 200');

    [, $stBudiBack] = loginAs('3301', '1234');
    assertEqual(200, $stBudiBack, 'Budi harus bisa login kembali setelah dipulihkan');
});

// 11. Export Rekap Absensi CSV, Dashboard Matrix & Login Rate Limiter (429)
runTest('11_export_absensi_dashboard_matrix_dan_rate_limiter', static function (): void {
    [$adminJar] = loginAs('7700', '1234');
    [$guruJar] = loginAs('4400', '1234');

    // Dashboard Matrix 3-role
    [$stStats, $statsRes] = httpRequest('GET', 'backend/api/admin/dashboard/stats.php', $adminJar);
    assertEqual(200, $stStats, 'Stats dashboard harus 200');
    assertTrue(isset($statsRes['data']['total_materi'], $statsRes['data']['absensi_terbuka'], $statsRes['data']['akun_nonaktif']), 'Dashboard Matrix harus lengkap');

    // Export CSV Absensi Pengajar
    [, $gk] = httpRequest('GET', 'backend/api/pengajar/kelas/list.php', $guruJar);
    $firstKelas = (int) ($gk['data'][0]['id_kelas'] ?? 0);
    [$stCsv, $csvRaw] = httpRequest('GET', 'backend/api/pengajar/absensi/export.php?id_kelas=' . $firstKelas, $guruJar);
    assertEqual(200, $stCsv, 'Export CSV harus 200');
    assertTrue(is_string($csvRaw) && strpos($csvRaw, 'Kode Siswa') !== false, 'CSV harus memuat header rekap');

    // Rate Limiter: 5x gagal pada kode dummy -> percobaan ke-6 diblokir 429
    $dummyKode = '3398';
    require_once dirname(__DIR__) . '/backend/config/database.php';
    $db = (new Database())->getConnection();
    $db->prepare('DELETE FROM login_attempts WHERE identifier = :id')->execute([':id' => $dummyKode]);

    for ($i = 0; $i < 5; $i++) {
        [, $stFail] = loginAs($dummyKode, 'salah_terus');
        assertEqual(401, $stFail, 'Percobaan gagal ke-' . ($i + 1) . ' harus 401');
    }
    [, $stLocked] = loginAs($dummyKode, 'salah_terus');
    assertEqual(429, $stLocked, 'Percobaan ke-6 harus diblokir rate limiter HTTP 429');

    // Bersihkan record uji rate limiter
    $db->prepare('DELETE FROM login_attempts WHERE identifier = :id')->execute([':id' => $dummyKode]);
});

runTest('12_tiga_guru_penugasan_absensi_sakit_dan_materi_teks', static function (): void {
    foreach (['4400', '4401', '4402'] as $kode) {
        [, $st] = loginAs($kode, '1234');
        assertEqual(200, $st, "Login guru $kode harus 200");
    }
    [$guruJar] = loginAs('4402', '1234');
    [, $kl] = httpRequest('GET', 'backend/api/pengajar/kelas/list.php', $guruJar);
    assertTrue(count($kl['data'] ?? []) > 0, 'Pak Ito harus punya kelas');
    $idKelas = (int) $kl['data'][0]['id_kelas'];

    $tgl = date('Y-m-d', strtotime('+' . random_int(400, 900) . ' days'));
    [$stOpen, $open] = httpRequest('POST', 'backend/api/absensi/open.php', $guruJar, ['id_kelas' => $idKelas, 'tanggal' => $tgl, 'mode' => 'manual']);
    assertEqual(201, $stOpen, 'Buka sesi manual harus 201');
    $idAbs = (int) $open['data']['id_absensi'];
    [, $att] = httpRequest('GET', 'backend/api/pengajar/absensi/attendance.php?id_absensi=' . $idAbs, $guruJar);
    $idSiswa = (int) $att['data']['siswa'][0]['id_siswa'];
    [$stSet] = httpRequest('POST', 'backend/api/pengajar/absensi/set_status.php', $guruJar, ['id_absensi' => $idAbs, 'data' => [['id_siswa' => $idSiswa, 'status' => 'sakit', 'catatan' => 'Demam']]]);
    assertEqual(200, $stSet, 'Set status sakit + alasan harus 200');
    [$stList] = httpRequest('GET', 'backend/api/pengajar/absensi/list.php', $guruJar);
    assertEqual(200, $stList, 'List absensi semua kelas harus 200');
    [$stClose] = httpRequest('POST', 'backend/api/absensi/close.php', $guruJar, ['id_absensi' => $idAbs]);
    assertEqual(200, $stClose, 'Tutup sesi harus 200');

    [$stRep, $rep] = httpRequest('GET', 'backend/api/pengajar/report.php', $guruJar);
    assertEqual(200, $stRep, 'Rekap capaian pengajar harus 200');
    assertTrue(isset($rep['data']['ringkasan']['jumlah_siswa']), 'Ringkasan rekap capaian pengajar harus ada');

    [$adminJar] = loginAs('7700', '1234');
    [$stAs, $as] = httpRequest('GET', 'backend/api/admin/pengajar/assignments.php', $adminJar);
    assertEqual(200, $stAs, 'Daftar penugasan harus 200');
    assertTrue(count($as['data']['assignments'] ?? []) > 0 && count($as['data']['rombel_options'] ?? []) > 0, 'Penugasan dan opsi rombel harus ada');
});

echo "\nRINGKASAN TEST: PASSED={$passed}, FAILED={$failed}\n";
exit($failed > 0 ? 1 : 0);
