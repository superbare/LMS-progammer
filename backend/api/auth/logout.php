<?php
/*
================================================================================
LOKASI FILE : backend/api/auth/logout.php
GUNA FILE   : Menghancurkan session PHP di sisi server beserta cookie PHPSESSID
              agar pergantian akun (Siswa / Pengajar / Admin) tidak meninggalkan
              sesi akun sebelumnya di peramban yang sama.
================================================================================
*/

require_once __DIR__ . '/../../functions/response.php';
require_once __DIR__ . '/../../functions/auth.php';

initApi('POST');

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        (bool) $params['secure'],
        (bool) $params['httponly']
    );
}

session_destroy();

sendSuccess('Logout berhasil. Sesi pengguna telah diakhiri.');
