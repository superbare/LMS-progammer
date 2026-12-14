<?php
/*
================================================================================
LOKASI FILE : backend/config/mail.example.php
GUNA FILE   : Contoh template konfigurasi email untuk hosting (salin menjadi
              backend/config/mail.php di server hosting, jangan di-commit ke Git).
================================================================================
*/

return [
    // WAJIB untuk InfinityFree / hosting gratis (port 443 HTTPS selalu terbuka;
    // port SMTP 587/465 diblokir oleh firewall InfinityFree).
    // Ambil di dashboard Brevo -> SMTP & API -> API Keys (format xkeysib-...).
    'api_key'    => '',

    // Pengaturan SMTP (untuk localhost / VPS yang membuka port 587/465)
    'host'       => 'smtp-relay.brevo.com',
    'port'       => 587,
    'username'   => '',
    'password'   => '',

    // Email pengirim yang sudah diverifikasi di Brevo (Sender & Domains)
    'from_email' => 'noreply@example.com',
    'from_name'  => 'LMS PELITA',

    // URL folder frontend di hosting (tanpa tanda garis miring di akhir)
    'app_url'    => 'http://lmspelita.rf.gd/frontend',
];
