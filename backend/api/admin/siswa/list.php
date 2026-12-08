<?php
/*
================================================================================
LOKASI FILE : backend/api/admin/siswa/list.php
GUNA FILE   : Mengambil daftar siswa aktif (is_active = 1) dengan dukungan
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
    $sql = 'SELECT id_siswa, kode_siswa, nama, email FROM siswa WHERE is_active = 1';
    $params = [];

    if ($keyword !== '') {
        $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $keyword);
        $like = '%' . $escaped . '%';
        $sql .= ' AND (nama LIKE :q1 OR kode_siswa LIKE :q2 OR email LIKE :q3)';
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
            'id_siswa'   => (int) $row['id_siswa'],
            'kode_siswa' => $row['kode_siswa'],
            'nama'       => $row['nama'],
            'email'      => $row['email'],
        ];
    }

    sendSuccess('Daftar siswa berhasil diambil.', $list);
} catch (Throwable $error) {
    sendServerError($error, 'admin/siswa/list');
}
