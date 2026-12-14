<?php
/*
================================================================================
LOKASI FILE : backend/functions/mail_transport.php
GUNA FILE   : Menyiapkan pengiriman email LMS melalui dua jalur:
              1. Brevo HTTP API v3 (HTTPS port 443 via cURL) — utama untuk hosting
                 gratis (InfinityFree/rf.gd) yang memblokir port SMTP 465/587.
              2. PHPMailer SMTP — digunakan di localhost / server yang membuka
                 port 587/465.
================================================================================
*/

use PHPMailer\PHPMailer\PHPMailer;

function loadMailConfig(): array
{
    return require dirname(__DIR__) . '/config/mail_environment.php';
}

function createSmtpMailer(array $mailConfig): PHPMailer
{
    require_once dirname(__DIR__) . '/vendor/autoload.php';

    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $mailConfig['host'];
    $mail->SMTPAuth = true;
    $mail->Username = $mailConfig['username'];
    $mail->Password = $mailConfig['password'];
    $mail->Port = (int) $mailConfig['port'];
    $mail->SMTPSecure = $mail->Port === 465
        ? PHPMailer::ENCRYPTION_SMTPS
        : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->CharSet = 'UTF-8';
    $mail->Timeout = 10;

    $mail->setFrom($mailConfig['from_email'], $mailConfig['from_name']);

    return $mail;
}

function sendViaBrevoHttpApi(
    array $mailConfig,
    string $recipientEmail,
    string $subject,
    string $htmlBody,
    string $altBody
): void {
    if (!function_exists('curl_init')) {
        throw new RuntimeException('Ekstensi PHP cURL tidak tersedia untuk Brevo API.');
    }

    $payload = json_encode([
        'sender'      => [
            'name'  => $mailConfig['from_name'],
            'email' => $mailConfig['from_email'],
        ],
        'to'          => [['email' => $recipientEmail]],
        'subject'     => $subject,
        'htmlContent' => $htmlBody,
        'textContent' => $altBody,
    ], JSON_UNESCAPED_UNICODE);

    $ch = curl_init('https://api.brevo.com/v3/smtp/email');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT        => 15,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_HTTPHEADER     => [
            'accept: application/json',
            'content-type: application/json',
            'api-key: ' . $mailConfig['api_key'],
        ],
        CURLOPT_POSTFIELDS     => $payload,
    ]);

    $resp = curl_exec($ch);
    $err  = curl_error($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($resp === false || $code < 200 || $code >= 300) {
        throw new RuntimeException(
            'Brevo API gagal (HTTP ' . $code . '): ' . ($err ?: (string) $resp)
        );
    }
}

/**
 * Mengirim email transaksi. Jika api_key (LMS_BREVO_API_KEY) tersedia, gunakan
 * Brevo HTTPS API (port 443, lolos firewall hosting gratis); jika gagal atau tidak
 * diset, coba lewat SMTP PHPMailer.
 */
function sendEmailMessage(
    array $mailConfig,
    string $recipientEmail,
    string $subject,
    string $htmlBody,
    string $altBody
): void {
    $hasApiKey = !empty($mailConfig['api_key']);
    $hasSmtp = !empty($mailConfig['host']) && !empty($mailConfig['username']) && !empty($mailConfig['password']);

    if ($hasApiKey) {
        try {
            sendViaBrevoHttpApi($mailConfig, $recipientEmail, $subject, $htmlBody, $altBody);
            return;
        } catch (Throwable $apiError) {
            error_log('[LMS][Mail][BrevoAPI] ' . $apiError->getMessage());
            if (!$hasSmtp) {
                throw $apiError;
            }
        }
    }

    if ($hasSmtp) {
        $mail = createSmtpMailer($mailConfig);
        $mail->addAddress($recipientEmail);
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $htmlBody;
        $mail->AltBody = $altBody;
        $mail->send();
        return;
    }

    throw new RuntimeException('Tidak ada metode pengiriman email yang valid (API key / SMTP).');
}
