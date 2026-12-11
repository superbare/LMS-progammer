# PPT Bagian Programmer — LMS PELITA / EduSiswa (8 Slide Final)

- **URL Live Hosting:** [http://lmspelita.rf.gd](http://lmspelita.rf.gd)
- **Berkas Presentasi Bergambar:** [PPT_Bagian_Programmer.pptx](file:///Applications/XAMPP/xamppfiles/htdocs/LMS/docs/PPT_Bagian_Programmer.pptx)

---

## Slide 1: Cover — LMS PELITA / EduSiswa
**Pembicara:** Tim Programmer (Akbar, Devan, Afif)
- Learning Management System jenjang SMA dengan 3 peran terintegrasi (`Admin`, `Pengajar`, `Siswa`), Notifikasi Lintas Peran, dan Keamanan Sesi 30 Menit.
- **Visual Terpasang:** Tangkapan layar nyata halaman Login (`bab01_login.png`) tanpa kotak akun demo.

## Slide 2: Arsitektur & Stack Teknologi Sistem
**Pembicara:** Akbar — Programmer (Arsitektur)
- Modular Monolith 3-Lapis (*Presentation -> REST-JSON API -> Data Access PDO*).
- Backend PHP 8 Native PDO + Frontend HTML5, CSS3 (`?v=6`), Bootstrap 5, Vanilla JS (`api.js` *same-origin*).
- Integrasi Cloudflare Turnstile & PHPMailer SMTP.
- Live Hosting: `http://lmspelita.rf.gd` (entry `index.php` langsung ke `frontend/login.html`).
- **Visual Terpasang:** Diagram Arsitektur 3-Lapis (`ppt_arch.png`).

## Slide 3: ERD & Struktur 25 Tabel Basis Data
**Pembicara:** Akbar — Programmer (Basis Data)
- Berkembang menjadi **25 Tabel** melalui 20 file migrasi SQL (`001` s.d. `020`).
- Kolom `foto_profil`, `is_active`, & `deleted_at` (*Soft Delete*) pada `admin`, `pengajar`, `siswa`.
- Tabel `notifikasi` lintas 3 peran (*unread badge* & *mark-as-read*) dan `rekapan_nilai` (*Single Source of Truth* Pengajar -> Rapor Siswa).
- Zona waktu diseragamkan `Asia/Jakarta`.
- **Visual Terpasang:** Pemetaan 25 Tabel Basis Data `lmsdb` (`ppt_erd.png`).

## Slide 4: Manajemen Git & Matriks Kontribusi
**Pembicara:** Devan & Afif — Programmer (Git)
- Branch terpisah per fitur/peran sebelum Pull Request & code review ke `main`.
- Pembagian tanggung jawab Akbar (`Auth/Admin/Notifikasi`), Devan (`Modul Siswa`), dan Afif (`Modul Pengajar`).
- Sinkronisasi repo pribadi (`superbare`) dan penyerahan via branch fitur ke repo PM (`origin`, tidak di `main`).
- **Visual Terpasang:** Diagram Alur Branch, Kontribusi, & Repositori GitHub (`ppt_git.png`).

## Slide 5: Demo End-to-End (1/2): Auth Bersih & Portal Admin
**Pembicara:** Akbar — Programmer (Auth & Admin)
- Login bersih tanpa daftar akun contoh + deteksi peran otomatis (`77xx` / `44xx` / `33xx`).
- Alur `Data Kelas -> Atur Anggota` membuka halaman khusus `kelas-anggota.html` menampilkan Pengajar Pengampu, Siswa Peserta, & *empty state*.
- Notifikasi Topbar lintas peran & manajemen Foto Profil (unggah, edit, hapus).
- **Visual Terpasang:** Tangkapan layar nyata `admin/kelas-anggota.html` (`ppt_kelas_anggota.png`).

## Slide 6: Demo End-to-End (2/2): Portal Pengajar & Siswa
**Pembicara:** Afif & Devan — Programmer (Demo)
- Pengajar: Materi/Tugas memicu notifikasi otomatis ke siswa; input **Rekapan Nilai & Keaktifan** (`rekapan_save.php`).
- Siswa: 4 Kartu Dashboard interaktif (*clickable*), Kuis CBT (`clearInterval`, `"Selesai Dikerjakan"`, & proteksi keluar `beforeunload`), Absensi WIB terurut (aktif → mapel → kronologis) + poin per mapel.
- **Visual Terpasang:** Tangkapan layar nyata `pengajar/report.html` (`bab12_pengajar_report.png`) & `siswa/absensi.html` (`bab15_siswa_absensi.png`).

## Slide 7: Keamanan Sistem & Cuplikan Kode Penting
**Pembicara:** Akbar — Programmer (Keamanan)
- Session Timeout 30 menit (`SESSION_TIMEOUT_SECONDS = 1800`, `session.gc_maxlifetime`, `$_SESSION['last_activity']`) + `session_regenerate_id(true)`.
- Password `PASSWORD_BCRYPT` + PDO Prepared Statements (`ATTR_EMULATE_PREPARES => false`).
- Validasi MIME `finfo` + Rate Limiter `login_attempts` (HTTP 429).
- **Visual Terpasang:** Panel kode keamanan `auth.php`, `login.php`, & PDO (`ppt_security.png`).

## Slide 8: Hasil Verifikasi E2E & Pernyataan AI
**Pembicara:** Tim Programmer (Akbar, Devan, Afif)
- Suite Uji Otomatis PHP (`tests/run_tests.php`): **12/12 PASS** (`PASSED=12, FAILED=0`), PHP/JS lint 0 error.
- Penggunaan AI dinyatakan transparan sebagai asisten penulisan & review kode; seluruh alur diverifikasi penuh oleh tim.
- **Visual Terpasang:** Output Suite Uji E2E & Pernyataan Penggunaan AI (`ppt_tests.png`).
