<?php

// Memastikan session pengguna aktif sebelum digunakan.
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Mengecek apakah pengguna sudah login.
// Menghentikan proses dan mengirim response 401 jika session tidak ditemukan.
function requireLogin(): array
{
    if (empty($_SESSION['id']) || empty($_SESSION['role'])) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Anda harus login terlebih dahulu."]);
        exit;
    }

    return $_SESSION;
}

// Mengecek apakah pengguna yang login memiliki role yang sesuai.
// Menghentikan proses dan mengirim response 403 jika role tidak cocok.
function requireRole(string $allowedRole): array
{
    $session = requireLogin();

    if ($session['role'] !== $allowedRole) {
        http_response_code(403);
        echo json_encode(["success" => false, "message" => "Anda tidak memiliki akses untuk melakukan tindakan ini."]);
        exit;
    }

    return $session;
}

/**
 * Daftar putih pemetaan role -> nama tabel & kolom database (prinsip DRY).
 * Dipakai oleh login dan modul profil agar pemetaan tabel tidak diduplikasi.
 */
function getAllRoleTableConfigs(): array
{
    return [
        'admin' => [
            'table'       => 'admin',
            'primary'     => 'id_admin',
            'id_column'   => 'id_admin',
            'kode'        => 'kode_admin',
            'kode_column' => 'kode_admin',
        ],
        'pengajar' => [
            'table'       => 'pengajar',
            'primary'     => 'id_pengajar',
            'id_column'   => 'id_pengajar',
            'kode'        => 'kode_pengajar',
            'kode_column' => 'kode_pengajar',
        ],
        'siswa' => [
            'table'       => 'siswa',
            'primary'     => 'id_siswa',
            'id_column'   => 'id_siswa',
            'kode'        => 'kode_siswa',
            'kode_column' => 'kode_siswa',
        ],
    ];
}

function getRoleTableConfig(string $role): ?array
{
    $configs = getAllRoleTableConfigs();
    return $configs[$role] ?? null;
}