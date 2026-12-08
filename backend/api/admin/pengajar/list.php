<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/pengajar/list.php
GUNA FILE   : Mengambil daftar pengajar aktif (is_active = 1) dengan dukungan
              pencarian aman ?q= (escaped LIKE) untuk tabel & dropdown admin.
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

$database = new Database();
$db = $database->getConnection();

try {
    $sql = 'SELECT id_pengajar, kode_pengajar, nama, email FROM pengajar WHERE is_active = 1';
    $params = [];

    if ($keyword !== '') {
        $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $keyword);
        $like = '%' . $escaped . '%';
        $sql .= ' AND (nama LIKE :q1 OR kode_pengajar LIKE :q2 OR email LIKE :q3)';
        $params[':q1'] = $like;
        $params[':q2'] = $like;
        $params[':q3'] = $like;
    }
    $sql .= ' ORDER BY nama ASC';

    $statement = $db->prepare($sql);
    $statement->execute($params);

    $list = [];
    foreach ($statement->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $list[] = [
            'id_pengajar'   => (int) $row['id_pengajar'],
            'kode_pengajar' => $row['kode_pengajar'],
            'nama'          => $row['nama'],
            'email'         => $row['email'],
        ];
    }

    sendSuccess('Daftar pengajar berhasil diambil.', $list);
} catch (Throwable $error) {
    sendServerError($error, 'admin/pengajar/list');
}
