<?php
/*
================================================================================
LOKASI FILE : backend/config/mail_environment.php
GUNA FILE   : Memuat konfigurasi email LMS dari environment variable ATAU file
              opsional backend/config/mail.php (untuk hosting tanpa env var).
              Mendukung jalur SMTP (localhost) maupun Brevo HTTPS API (hosting
              gratis yang memblokir port SMTP 465/587).
================================================================================
*/

$fileConfigPath = __DIR__ . '/mail.php';
$fileConfig = [];
if (is_file($fileConfigPath)) {
    $loaded = require $fileConfigPath;
    if (is_array($loaded)) {
        $fileConfig = $loaded;
    }
}

$pickConfig = static function (string $envKey, string $fileKey, $default = false) use ($fileConfig) {
    $envVal = getenv($envKey);
    if ($envVal !== false && trim((string) $envVal) !== '') {
        return trim((string) $envVal);
    }
    if (isset($fileConfig[$fileKey]) && trim((string) $fileConfig[$fileKey]) !== '') {
        return trim((string) $fileConfig[$fileKey]);
    }
    return $default;
};

$brevoApiKey   = $pickConfig('LMS_BREVO_API_KEY', 'api_key', '');
$smtpHost      = $pickConfig('LMS_SMTP_HOST', 'host', '');
$smtpUsername  = $pickConfig('LMS_SMTP_USER', 'username', '');
$smtpPassword  = $pickConfig('LMS_SMTP_PASS', 'password', '');
$smtpFromEmail = $pickConfig('LMS_SMTP_FROM_EMAIL', 'from_email', '');
$smtpFromName  = $pickConfig('LMS_SMTP_FROM_NAME', 'from_name', 'LMS PELITA');
$appUrl        = $pickConfig('LMS_APP_URL', 'app_url', '');
$smtpPortRaw   = $pickConfig('LMS_SMTP_PORT', 'port', 587);
$smtpPort      = filter_var($smtpPortRaw, FILTER_VALIDATE_INT);

// Fallback otomatis ke URL host saat ini bila LMS_APP_URL belum diset
if ($appUrl === '' && !empty($_SERVER['HTTP_HOST'])) {
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $scriptDir = dirname($_SERVER['SCRIPT_NAME'] ?? '');
    $baseRoot = preg_replace('#/backend/.*$#', '', $scriptDir);
    $appUrl = $scheme . '://' . $_SERVER['HTTP_HOST'] . rtrim((string) $baseRoot, '/') . '/frontend';
}

$hasBrevoApi = ($brevoApiKey !== '');
$hasSmtp = (
    $smtpHost !== ''
    && $smtpUsername !== ''
    && $smtpPassword !== ''
    && in_array($smtpPort, [465, 587], true)
);

if (
    (!$hasBrevoApi && !$hasSmtp)
    || !filter_var($smtpFromEmail, FILTER_VALIDATE_EMAIL)
    || !filter_var($appUrl, FILTER_VALIDATE_URL)
) {
    throw new RuntimeException('Mail configuration is missing (set LMS_BREVO_API_KEY or LMS_SMTP_* / backend/config/mail.php).');
}

return [
    'api_key'    => $brevoApiKey,
    'host'       => $smtpHost,
    'port'       => $smtpPort ?: 587,
    'username'   => $smtpUsername,
    'password'   => $smtpPassword,
    'from_email' => $smtpFromEmail,
    'from_name'  => $smtpFromName,
    'app_url'    => rtrim($appUrl, '/'),
];
