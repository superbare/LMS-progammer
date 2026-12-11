# PPT Bagian Programmer — LMS PELITA / EduSiswa

---

## Slide 1: Arsitektur & Stack Teknologi LMS
**Pembicara:** Akbar (Programmer — Arsitektur & Keamanan)
- Arsitektur **Modular Monolith 3-Lapis**: Presentation (`frontend/`), API REST-JSON (`backend/api/`), Data Access (`PDO MySQL`).
- Stack: HTML5, CSS3, Bootstrap 5, Vanilla JS (ES6+), PHP 8 Native, MariaDB/MySQL (`lmsdb`).
- Keamanan & Integrasi: Cloudflare Turnstile & PHPMailer.
- `[TEMPEL CAPTURE GAMBAR: Diagram Arsitektur 3-Lapis & Struktur Folder]`

## Slide 2: ERD & Struktur Relasi Tabel Utama
**Pembicara:** Akbar (Programmer — Basis Data)
- **25 Tabel Terintegrasi** (Migrasi `001` s.d. `020`): `admin`, `pengajar`, `siswa`, `tahun_ajaran`, `kelas`, `kelas_pengajar`, `kelas_siswa`.
- Modul Pembelajaran: `materi`, `materi_selesai`, `tugas`, `pengumpulan_tugas`, `kuis`, `soal_kuis`, `percobaan_kuis`, `jawaban_kuis`.
- Modul Baru: `notifikasi` (lintas peran) dan `rekapan_nilai` (*single source of truth*).
- `[TEMPEL CAPTURE GAMBAR: ERD Logikal / Struktur Tabel lmsdb]`

## Slide 3: Praktik Manajemen Git & Kolaborasi Tim
**Pembicara:** Devan & Afif (Programmer — Kolaborasi Git)
- Branch `main` + branch fitur per peran (`feat/modul-siswa`, `feat/modul-pengajar`).
- Alur kerja: `git checkout -b` -> `commit` terstruktur -> *Pull Request* & *code review* bersama.
- Kepemilikan kode: Akbar (Auth/Admin/Notifikasi), Devan (Siswa), Afif (Pengajar).
- `[TEMPEL CAPTURE GAMBAR: Riwayat Commit & Branch GitHub]`

## Slide 4: Alur Demo End-to-End (Admin -> Pengajar -> Siswa)
**Pembicara:** Afif & Devan (Programmer — Demo Sistem)
- **Live Hosting:** `http://lmspelita.rf.gd`
- **Admin (`7700`):** Kelola Tahun Ajaran, `Data Kelas -> Atur Anggota` (`kelas-anggota.html`), & Edit/Hapus Foto Profil.
- **Pengajar (`4400`):** Unggah Materi/Tugas (picu Notifikasi), Buka Absensi Mandiri, Input Rekapan Nilai, Edit/Hapus Foto Profil.
- **Siswa (`3300`):** Dashboard 4 Box Interaktif, Kuis (Timer & Proteksi Keluar), Absensi Mandiri, Rekapan, & Edit/Hapus Foto Profil.
- `[TEMPEL CAPTURE GAMBAR: Dashboard 3 Peran & Notifikasi Topbar]`

## Slide 5: Cuplikan Kode Penting & Keamanan Sistem
**Pembicara:** Akbar (Programmer — Keamanan)
- `password_hash($password, PASSWORD_BCRYPT)` & `password_verify()`.
- PDO Prepared Statements (`ATTR_EMULATE_PREPARES => false`).
- Session Timeout 30 menit (`session.gc_maxlifetime = 1800`, `$_SESSION['last_activity']`, `session_regenerate_id(true)`).
- `[TEMPEL CAPTURE GAMBAR: Cuplikan Kode backend/functions/auth.php & login.php]`

## Slide 6: Pernyataan Penggunaan AI Secara Transparan
**Pembicara:** Tim Programmer (Akbar, Devan, Afif)
- AI Coding Assistant digunakan sebagai alat bantu percepatan penulisan kode, *refactoring*, dan pengujian.
- Seluruh logika bisnis, kueri SQL, keamanan sesi, dan uji E2E (`12/12 PASS`) diverifikasi langsung oleh tim.
- `[TEMPEL CAPTURE GAMBAR: Output Suite Uji tests/run_tests.php (PASSED=12, FAILED=0)]`
