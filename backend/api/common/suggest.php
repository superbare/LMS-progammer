<?php
/*
================================================================================
LOKASI FILE : backend/api/common/suggest.php
GUNA FILE   : Centralized Auto-Suggestion API (Hybrid Search <datalist>)
              untuk seluruh role (admin, pengajar, siswa).
              Method : GET
              Query  : ?type=siswa|pengajar|kelas|materi|tugas&q=<min 2 char>
              Keamanan:
              - Wajib login & scoped sesuai role session.
              - PDO Prepared Statement native dengan named parameter unik (:q1, :q2).
              - Escaping wildcard LIKE (%, _, \).
================================================================================
*/

declare(strict_types=1);

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

const SUGGEST_MIN_LEN = 2;
const SUGGEST_MAX_LEN = 100;
const SUGGEST_LIMIT   = 10;

initApi('GET');

$session = requireLogin();
$role = (string) $session['role'];
$userId = (int) $session['id'];

$type = isset($_GET['type']) && is_string($_GET['type']) ? strtolower(trim($_GET['type'])) : '';
$q = isset($_GET['q']) && is_string($_GET['q']) ? trim($_GET['q']) : '';

$allowedTypes = ['siswa', 'pengajar', 'kelas', 'materi', 'tugas'];
if (!in_array($type, $allowedTypes, true)) {
    sendError('Tipe suggestion tidak valid. Gunakan: siswa, pengajar, kelas, materi, atau tugas.', 400);
}

if (mb_strlen($q, 'UTF-8') > SUGGEST_MAX_LEN) {
    sendError('Kata kunci pencarian maksimal ' . SUGGEST_MAX_LEN . ' karakter.', 400);
}

if (mb_strlen($q, 'UTF-8') < SUGGEST_MIN_LEN) {
    sendSuccess('Minimal ' . SUGGEST_MIN_LEN . ' karakter untuk saran otomatis.', []);
}

$escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q);
$likeParam = '%' . $escaped . '%';

$database = new Database();
$db = $database->getConnection();

try {
    $sql = '';
    $params = [];

    if ($type === 'siswa') {
        if ($role === 'admin') {
            $sql = 'SELECT DISTINCT nama AS label, kode_siswa AS sub
                      FROM siswa
                     WHERE is_active = 1 AND (nama LIKE :q1 OR kode_siswa LIKE :q2)
                     ORDER BY nama ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':q1' => $likeParam, ':q2' => $likeParam];
        } elseif ($role === 'pengajar') {
            $sql = 'SELECT DISTINCT s.nama AS label, s.kode_siswa AS sub
                      FROM siswa s
                     INNER JOIN kelas_siswa ks ON ks.id_siswa = s.id_siswa
                     INNER JOIN kelas_pengajar kp ON kp.id_kelas = ks.id_kelas
                     WHERE s.is_active = 1 AND kp.id_pengajar = :uid
                       AND (s.nama LIKE :q1 OR s.kode_siswa LIKE :q2)
                     ORDER BY s.nama ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam, ':q2' => $likeParam];
        } else {
            sendError('Role siswa tidak diizinkan mencari daftar siswa.', 403);
        }
    } elseif ($type === 'pengajar') {
        if ($role !== 'admin') {
            sendError('Hanya admin yang dapat mencari daftar pengajar.', 403);
        }
        $sql = 'SELECT DISTINCT nama AS label, kode_pengajar AS sub
                  FROM pengajar
                 WHERE is_active = 1 AND (nama LIKE :q1 OR kode_pengajar LIKE :q2)
                 ORDER BY nama ASC LIMIT ' . SUGGEST_LIMIT;
        $params = [':q1' => $likeParam, ':q2' => $likeParam];
    } elseif ($type === 'kelas') {
        if ($role === 'admin') {
            $sql = 'SELECT DISTINCT nama_kelas AS label, semester AS sub
                      FROM kelas
                     WHERE nama_kelas LIKE :q1
                     ORDER BY nama_kelas ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':q1' => $likeParam];
        } elseif ($role === 'pengajar') {
            $sql = 'SELECT DISTINCT k.nama_kelas AS label, k.semester AS sub
                      FROM kelas k
                     INNER JOIN kelas_pengajar kp ON kp.id_kelas = k.id_kelas
                     WHERE kp.id_pengajar = :uid AND k.nama_kelas LIKE :q1
                     ORDER BY k.nama_kelas ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam];
        } else {
            $sql = 'SELECT DISTINCT k.nama_kelas AS label, k.semester AS sub
                      FROM kelas k
                     INNER JOIN kelas_siswa ks ON ks.id_kelas = k.id_kelas
                     WHERE ks.id_siswa = :uid AND k.nama_kelas LIKE :q1
                     ORDER BY k.nama_kelas ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam];
        }
    } elseif ($type === 'materi') {
        if ($role === 'admin') {
            $sql = 'SELECT DISTINCT m.judul AS label, k.nama_kelas AS sub
                      FROM materi m INNER JOIN kelas k ON k.id_kelas = m.id_kelas
                     WHERE m.judul LIKE :q1 OR m.deskripsi LIKE :q2
                     ORDER BY m.judul ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':q1' => $likeParam, ':q2' => $likeParam];
        } elseif ($role === 'pengajar') {
            $sql = 'SELECT DISTINCT m.judul AS label, k.nama_kelas AS sub
                      FROM materi m INNER JOIN kelas k ON k.id_kelas = m.id_kelas
                     WHERE m.id_pengajar = :uid AND (m.judul LIKE :q1 OR m.deskripsi LIKE :q2)
                     ORDER BY m.judul ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam, ':q2' => $likeParam];
        } else {
            $sql = 'SELECT DISTINCT m.judul AS label, k.nama_kelas AS sub
                      FROM materi m
                     INNER JOIN kelas k ON k.id_kelas = m.id_kelas
                     INNER JOIN kelas_siswa ks ON ks.id_kelas = m.id_kelas
                     WHERE ks.id_siswa = :uid AND (m.judul LIKE :q1 OR m.deskripsi LIKE :q2)
                     ORDER BY m.judul ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam, ':q2' => $likeParam];
        }
    } elseif ($type === 'tugas') {
        if ($role === 'admin') {
            $sql = 'SELECT DISTINCT t.judul AS label, k.nama_kelas AS sub
                      FROM tugas t INNER JOIN kelas k ON k.id_kelas = t.id_kelas
                     WHERE t.judul LIKE :q1 OR t.deskripsi LIKE :q2
                     ORDER BY t.judul ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':q1' => $likeParam, ':q2' => $likeParam];
        } elseif ($role === 'pengajar') {
            $sql = 'SELECT DISTINCT t.judul AS label, k.nama_kelas AS sub
                      FROM tugas t INNER JOIN kelas k ON k.id_kelas = t.id_kelas
                     WHERE t.id_pengajar = :uid AND (t.judul LIKE :q1 OR t.deskripsi LIKE :q2)
                     ORDER BY t.judul ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam, ':q2' => $likeParam];
        } else {
            $sql = 'SELECT DISTINCT t.judul AS label, k.nama_kelas AS sub
                      FROM tugas t
                     INNER JOIN kelas k ON k.id_kelas = t.id_kelas
                     INNER JOIN kelas_siswa ks ON ks.id_kelas = t.id_kelas
                     WHERE ks.id_siswa = :uid AND (t.judul LIKE :q1 OR t.deskripsi LIKE :q2)
                     ORDER BY t.judul ASC LIMIT ' . SUGGEST_LIMIT;
            $params = [':uid' => $userId, ':q1' => $likeParam, ':q2' => $likeParam];
        }
    }

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    sendSuccess('Saran pencarian berhasil diambil.', $rows);
} catch (Throwable $error) {
    sendServerError($error, 'common/suggest');
}
