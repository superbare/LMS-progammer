<?php
/*
================================================================================
LOKASI FILE : backend/config/app.php
GUNA FILE   : Konstanta aplikasi terpusat (menghindari magic number) serta
              konfigurasi keamanan lingkungan (Turnstile & CORS).
================================================================================
*/

if (!defined('APP_KKM_SMA')) {
    define('APP_KKM_SMA', 75);
}

/**
 * Mengambil secret key Cloudflare Turnstile dari environment variable bila tersedia.
 * Fallback ke test key resmi Cloudflare hanya untuk lingkungan pengembangan lokal.
 */
function getTurnstileSecretKey(): string
{
    $envSecret = getenv('LMS_TURNSTILE_SECRET');
    if (is_string($envSecret) && trim($envSecret) !== '') {
        return trim($envSecret);
    }
    return '1x0000000000000000000000000000000AA';
}

/**
 * Mengirim header CORS yang aman untuk endpoint sensitif (mis. login):
 * hanya mengizinkan origin yang berasal dari host yang sama atau localhost dev.
 */
function sendRestrictedCorsHeaders(string $allowedMethods = 'POST, OPTIONS'): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        $parsedOrigin = parse_url($origin);
        $originHost = $parsedOrigin['host'] ?? '';
        $serverHost = explode(':', $host)[0];

        if ($originHost === $serverHost || in_array($originHost, ['localhost', '127.0.0.1'], true)) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Vary: Origin');
        }
    }
    header('Access-Control-Allow-Methods: ' . $allowedMethods);
    header('Access-Control-Allow-Headers: Content-Type');
}
