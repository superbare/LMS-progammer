# Pembagian Kerja & Git Ownership Tim Programmer

Dokumen ini memetakan kepemilikan modul dan alur kode (*Form -> Validasi -> Query Database*) untuk persiapan sesi tanya jawab & *live coding* dosen.

---

## 1. Akbar — Arsitektur Inti, Keamanan, Admin & Notifikasi Global
- **Modul & File:**
  - Keamanan & Sesi: `backend/functions/auth.php`, `backend/api/auth/login.php`, `backend/config/database.php`, `frontend/login.html`.
  - Admin: `frontend/admin/*.html` (termasuk `kelas-anggota.html`), `frontend/assets/js/admin.js`, `backend/api/admin/kelas/members.php`, `backend/api/admin/users/*`, `backend/api/profil/{upload_foto,delete_foto}.php`.
  - Notifikasi Global: `database/migrations/019_notifikasi_lintas_peran.sql`, `backend/functions/notifikasi.php`, `backend/api/notifikasi/{list,mark_read}.php`, `frontend/assets/js/ui-common.js`.
- **Alur Kode:** Form/Request -> `requireLogin()` & `requireRole()` + cek idle 1800 detik -> PDO Prepared Statement -> JSON Response.

## 2. Devan — Seluruh Modul Siswa (`siswa/`)
- **Modul & File:**
  - Dashboard & Mapel: `frontend/siswa/dashboard.html` (4 box *clickable*), `frontend/siswa/mapel.html`.
  - Kuis CBT: `frontend/assets/js/siswa-kuis-mulai.js` (timer & `beforeunload`), `frontend/assets/js/siswa-kuis-submit.js` (`clearInterval` & `"Selesai Dikerjakan"`).
  - Absensi Mandiri: `backend/api/siswa/absensi/list.php` (WIB & sorting prioritas), `frontend/assets/js/siswa-absensi.js` (poin per mapel).
  - Rekapan & Profil: `backend/api/siswa/report.php`, `frontend/siswa/profil.html`, `frontend/assets/js/profil.js`.
- **Perintah Git untuk Devan:**
  ```bash
  git checkout -b feat/modul-siswa
  git add frontend/siswa/ frontend/assets/js/siswa-*.js backend/api/siswa/
  git commit -m "feat(siswa): dashboard interaktif, proteksi kuis, sorting absensi & rekapan"
  git push -u origin feat/modul-siswa
  ```

## 3. Afif — Seluruh Modul Pengajar (`pengajar/`)
- **Modul & File:**
  - Materi & Tugas (+ Trigger Notifikasi): `backend/api/materi/create.php`, `backend/api/tugas/create.php`, `frontend/pengajar/{materi,tugas}.html`.
  - Absensi & Kuis: `frontend/pengajar/{absensi,kuis}.html`, `frontend/assets/js/pengajar-*.js`.
  - Input Rekapan & Profil: `backend/api/pengajar/rekapan_save.php`, `frontend/assets/js/pengajar-report.js`, `backend/api/profil/{upload_foto,delete_foto}.php`.
- **Perintah Git untuk Afif:**
  ```bash
  git checkout -b feat/modul-pengajar
  git add frontend/pengajar/ frontend/assets/js/pengajar-*.js backend/api/pengajar/ backend/api/materi/create.php backend/api/tugas/create.php
  git commit -m "feat(pengajar): trigger notifikasi, input rekapan nilai siswa, dan foto profil"
  git push -u origin feat/modul-pengajar
  ```
