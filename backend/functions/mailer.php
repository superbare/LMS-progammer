<?php

use PHPMailer\PHPMailer\PHPMailer;

// Mengirim email tautan pemulihan kata sandi lewat SMTP (Brevo).
// $resetToken adalah token asli (bukan hash); tautan dibangun di sini.
// Melempar exception jika konfigurasi atau pengiriman gagal.
function sendResetLinkEmail(string $recipientEmail, string $resetToken, int $validMinutes): void
{
    require_once __DIR__ . '/mail_transport.php';

    $mailConfig = loadMailConfig();

    $resetUrl = $mailConfig['app_url'] . '/ganti-password.html?token=' . rawurlencode($resetToken);
    $safeUrl = htmlspecialchars($resetUrl, ENT_QUOTES, 'UTF-8');

    $subject = 'Pemulihan Kata Sandi LMS';
    $htmlBody = "Halo,<br><br>"
        . "Kami menerima permintaan untuk mengatur ulang kata sandi akun LMS Anda.<br><br>"
        . "Klik tautan berikut untuk membuat kata sandi baru:<br>"
        . "<p><a href=\"{$safeUrl}\">Atur ulang kata sandi</a></p>"
        . "Jika tombol tidak bisa dibuka, salin alamat ini ke browser:<br>"
        . "{$safeUrl}<br><br>"
        . "Tautan bersifat rahasia dan hanya berlaku selama <b>{$validMinutes} menit</b>.<br><br>"
        . "Jika Anda tidak merasa meminta pemulihan, abaikan pesan ini. Akun Anda tetap aman.<br><br>"
        . "Salam,<br>Tim Administrator LMS";
    $altBody = "Atur ulang kata sandi LMS Anda lewat tautan ini:\n{$resetUrl}\n"
        . "Berlaku selama {$validMinutes} menit. Jangan bagikan tautan ini kepada siapa pun.";

    sendEmailMessage($mailConfig, $recipientEmail, $subject, $htmlBody, $altBody);
}