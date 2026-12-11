# Product Requirements Document (PRD) — LMS PELITA / EduSiswa

## 1. Ringkasan Produk
**LMS PELITA / EduSiswa** adalah platform Learning Management System terpadu untuk jenjang SMA yang menghubungkan **Admin**, **Pengajar**, dan **Siswa** dalam satu basis data MySQL (`lmsdb`).
- **URL Live Hosting:** [http://lmspelita.rf.gd](http://lmspelita.rf.gd)

## 2. Peran & Fitur Utama (Final)
### A. Autentikasi, Keamanan & Notifikasi Global
- Login terpusat (`frontend/login.html`) dengan deteksi peran otomatis berdasarkan awalan kode akun (`77xx` Admin, `44xx` Pengajar, `33xx` Siswa), tanpa menampilkan kotak akun contoh.
- Keamanan: `password_hash` (Bcrypt), PDO Prepared Statements, Rate Limiter, Cloudflare Turnstile, serta **Session Timeout 30 menit (1800 detik)** dengan `session_regenerate_id(true)`.
- Notifikasi Lintas Peran (`notifikasi`): Pemicu otomatis saat Pengajar mengunggah materi/tugas baru, lengkap dengan *unread badge* dan *mark-as-read* pada topbar ketiga peran.

### B. Portal Admin
- Dashboard statistik real-time & jam WIB.
- Manajemen Tahun Ajaran (4 semester Ganjil/Genap), Data Kelas, dan Penugasan Guru terpisah.
- Alur `Data Kelas -> Atur Anggota` (`kelas-anggota.html?id_kelas=...`) menampilkan pengajar pengampu & siswa terdaftar khusus kelas tersebut beserta *empty state* dan aksi tambah/keluarkan anggota.
- Manajemen Pengguna (CRUD, Hybrid Search, Soft Delete/Restore, Audit Log) serta unggah, ubah, dan hapus Foto Profil (JPG/PNG/WEBP maks 2MB).

### C. Portal Pengajar
- Dashboard 3 jenjang kelas (X, XI, XII) per mata pelajaran yang diampu.
- Kelola Materi (File, Link, Teks/Catatan Ringkas), Tugas (deadline `>` waktu saat ini WIB), Kuis & Soal PG/Isian, dan Absensi Mandiri terpadu (Lihat Kehadiran + Tutup Sesi + Alasan Izin/Sakit).
- Input Rekapan Nilai & Keaktifan Siswa (`rekapan_nilai`) sebagai *single source of truth* nilai siswa.
- Unggah, ubah/edit, dan hapus Foto Profil (`backend/api/profil/upload_foto.php` & `delete_foto.php`).

### D. Portal Siswa
- Dashboard dengan **4 box statistik interaktif** (*clickable* menuju Kelas/Mapel, Tugas, Kuis, dan Absensi).
- Belajar Materi (`Tandai Selesai`), Pengumpulan Tugas (`Upload File` / `Tulis Jawaban`), dan Kuis CBT (ber-timer, `clearInterval` & status `"Selesai Dikerjakan"` saat submit, proteksi `beforeunload`).
- Presensi Mandiri WIB (tombol `Isi Presensi Mandiri` aktif sesuai jadwal buka, urutan: sesi aktif di atas -> mapel -> kronologis lama ke baru, serta poin kehadiran per mata pelajaran).
- Rapor Capaian Siswa terhubung langsung ke `rekapan_nilai` Pengajar + Cetak PDF + unggah, ubah, & hapus Foto Profil.
