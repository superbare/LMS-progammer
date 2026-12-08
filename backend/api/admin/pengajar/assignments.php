<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/pengajar/assignments.php
GUNA FILE   : Mengambil daftar penugasan guru ke kelas & mata pelajaran yang
              terpisah (tingkat_kelas & mata_pelajaran), diurutkan dari penugasan
              terbaru untuk halaman Data Penugasan Admin.
              Method : GET
              Query  : ?q=...&id_pengajar=...&tingkat_kelas=...
================================================================================
*/

require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../functions/response.php';
require_once __DIR__ . '/../../../functions/auth.php';

initApi('GET');
requireRole('admin');

$keyword = isset($_GET['q']) && is_string($_GET['q']) ? trim($_GET['q']) : '';
if (mb_strlen($keyword, 'UTF-8') > 100) {
    sendError('Kata kunci pencarian maksimal 100 karakter.', 400);
}

$idPengajarFilter = null;
if (isset($_GET['id_pengajar']) && $_GET['id_pengajar'] !== '') {
    if (!ctype_digit((string) $_GET['id_pengajar']) || (int) $_GET['id_pengajar'] < 1) {
        sendError('Filter pengajar tidak valid.', 400);
    }
    $idPengajarFilter = (int) $_GET['id_pengajar'];
}

$tingkatFilter = isset($_GET['tingkat_kelas']) && is_string($_GET['tingkat_kelas'])
    ? trim($_GET['tingkat_kelas'])
    : '';

$database = new Database();
$db = $database->getConnection();

try {
    $sql = "SELECT
                kp.id_kelas_pengajar,
                kp.id_pengajar,
                p.kode_pengajar,
                p.nama AS nama_pengajar,
                kp.id_kelas,
                k.nama_kelas,
                COALESCE(NULLIF(k.tingkat_kelas, ''), TRIM(SUBSTRING_INDEX(k.nama_kelas, ' - ', -1))) AS tingkat_kelas,
                COALESCE(NULLIF(k.mata_pelajaran, ''), TRIM(SUBSTRING_INDEX(k.nama_kelas, ' - ', 1))) AS mata_pelajaran,
                k.id_tahun_ajaran,
                ta.nama_tahun_ajaran,
                k.semester,
                kp.created_at,
                (SELECT COUNT(*) FROM kelas_siswa ks WHERE ks.id_kelas = k.id_kelas) AS jumlah_siswa
            FROM kelas_pengajar kp
            INNER JOIN pengajar p ON p.id_pengajar = kp.id_pengajar AND p.is_active = 1
            INNER JOIN kelas k ON k.id_kelas = kp.id_kelas
            LEFT JOIN tahun_ajaran ta ON ta.id_tahun_ajaran = k.id_tahun_ajaran
            WHERE 1 = 1";

    $params = [];

    if ($idPengajarFilter !== null) {
        $sql .= ' AND kp.id_pengajar = :id_pengajar';
        $params[':id_pengajar'] = $idPengajarFilter;
    }

    if ($tingkatFilter !== '') {
        $sql .= ' AND COALESCE(NULLIF(k.tingkat_kelas, \'\'), TRIM(SUBSTRING_INDEX(k.nama_kelas, \' - \', -1))) = :tingkat';
        $params[':tingkat'] = $tingkatFilter;
    }

    if ($keyword !== '') {
        $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $keyword);
        $like = '%' . $escaped . '%';
        $sql .= ' AND (p.nama LIKE :q1 OR p.kode_pengajar LIKE :q2 OR k.nama_kelas LIKE :q3 OR k.mata_pelajaran LIKE :q4 OR k.tingkat_kelas LIKE :q5)';
        $params[':q1'] = $like;
        $params[':q2'] = $like;
        $params[':q3'] = $like;
        $params[':q4'] = $like;
        $params[':q5'] = $like;
    }

    $sql .= ' ORDER BY kp.id_kelas_pengajar DESC';

    $stmt = $db->prepare($sql);
    $stmt->execute($params);

    $assignments = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $assignments[] = [
            'id_kelas_pengajar' => (int) $row['id_kelas_pengajar'],
            'id_pengajar'       => (int) $row['id_pengajar'],
            'kode_pengajar'     => $row['kode_pengajar'],
            'nama_pengajar'     => $row['nama_pengajar'],
            'id_kelas'          => (int) $row['id_kelas'],
            'nama_kelas'        => $row['nama_kelas'],
            'tingkat_kelas'     => $row['tingkat_kelas'],
            'mata_pelajaran'    => $row['mata_pelajaran'],
            'id_tahun_ajaran'   => $row['id_tahun_ajaran'] === null ? null : (int) $row['id_tahun_ajaran'],
            'nama_tahun_ajaran' => $row['nama_tahun_ajaran'],
            'semester'          => $row['semester'],
            'jumlah_siswa'      => (int) $row['jumlah_siswa'],
            'created_at'        => $row['created_at'],
        ];
    }

    // Kumpulkan opsi Kelas (Rombel) & Mata Pelajaran standar SMA + yang sudah ada di DB
    $defaultRombel = [
        'Kelas X IPA 1',
        'Kelas X IPS 1',
        'Kelas XI IPA 1',
        'Kelas XI IPS 1',
        'Kelas XII IPA 1',
        'Kelas XII IPS 1',
    ];
    $rombelStmt = $db->query(
        "SELECT DISTINCT COALESCE(NULLIF(tingkat_kelas, ''), TRIM(SUBSTRING_INDEX(nama_kelas, ' - ', -1))) AS rombel
           FROM kelas
          WHERE nama_kelas <> 'kelas 1'
          ORDER BY rombel ASC"
    );
    $dbRombel = $rombelStmt ? $rombelStmt->fetchAll(PDO::FETCH_COLUMN) : [];
    $rombelOptions = array_values(array_unique(array_filter(array_merge($defaultRombel, $dbRombel))));

    $defaultMapel = [
        'IPA',
        'IPS',
        'Matematika',
        'IPA / Fisika',
        'IPA / Biologi',
        'IPA / Kimia',
        'IPS / Ekonomi',
        'IPS / Geografi',
        'IPS / Sosiologi',
        'Bahasa Indonesia',
        'Bahasa Inggris',
        'Pendidikan Kewarganegaraan',
        'Informatika / TIK',
        'Pendidikan Agama Islam',
        'Seni Budaya',
    ];
    $mapelStmt = $db->query(
        "SELECT DISTINCT COALESCE(NULLIF(mata_pelajaran, ''), TRIM(SUBSTRING_INDEX(nama_kelas, ' - ', 1))) AS mapel
           FROM kelas
          WHERE nama_kelas <> 'kelas 1'
          ORDER BY mapel ASC"
    );
    $dbMapel = $mapelStmt ? $mapelStmt->fetchAll(PDO::FETCH_COLUMN) : [];
    $mapelOptions = array_values(array_unique(array_filter(array_merge($defaultMapel, $dbMapel))));

    sendSuccess('Daftar penugasan guru berhasil diambil.', [
        'assignments'    => $assignments,
        'rombel_options' => $rombelOptions,
        'mapel_options'  => $mapelOptions,
    ]);
} catch (Throwable $error) {
    sendServerError($error, 'admin/pengajar/assignments');
}
