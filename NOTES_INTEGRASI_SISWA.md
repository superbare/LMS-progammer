# Notes Integrasi 3-Role (Admin, Pengajar, Siswa), Backend & Database LMS SMA

Dokumen ini merangkum seluruh pembaruan JS, Backend, Database, CSS, dan HTML hingga simulasi hosting end-to-end **Admin -> Pengajar -> Siswa**.

---

## 1. Catatan Perbedaan Aturan (`.continue/rules/frontend.md`)
Pada tahap awal, aturan `.continue/rules/frontend.md` membatasi perubahan hanya pada HTML/CSS dan melarang perubahan JS, backend, dan database. Atas instruksi eksplisit Anda agar UI sekaligus menampilkan data nyata dan tersinkron penuh di semua role:
- Seluruh perubahan DB dibuat **idempoten dan menjaga akun utama Project Manager** (`ADM001`, `7777`, `4444`, `3333`, `kelas 1`), kecuali **penghapusan 3 kuis uji sampah Lampiran 2** (`id_kuis` `1` `'kuis 1'`, `2` `'gvjvhvhjvh'`, `3` `'besok'` di `kelas 1`) sesuai permintaan.
- Tidak ada inline `<script>` maupun atribut `onclick=` di HTML.

---

## 2. Pembaruan Database (`lmsdb`)
1. **Migrasi Aditif `database/migrations/016_materi_detail_dan_progres.sql`:**
   - Menambah kolom nullable `materi.deskripsi` dan `materi.pertemuan`.
   - Menambah tabel `materi_selesai` (`id_materi_selesai`, `id_materi`, `id_siswa`, `waktu_selesai`).
2. **Seeder 3-Role `database/seed_siswa_sma.php`:**
   - Menambah helper `ensureRoleAccount()` untuk membuat/menyinkronkan akun simulasi lintas role:
     - **Admin Simulasi:** `7700` — `Admin Sekolah` (`password: 1234`, `email: admin.sekolah@lms.sch.id`).
     - **Pengajar Utama:** `4400` — `Ibu Nur Siti, S.Pd., M.Pd.` (`password: 1234`, `email: nursiti@lms.sch.id`).
     - **Siswa:** `3300` — `Akbar` (`password: 1234`, `email: maxakbar19@gmail.com`) dan `3301` — `Budi Santoso` (`password: 1234`, `email: budisansss@gmail.com`).
   - **Sinkronisasi Penuh 15 Kelas SMA (TA `2023/2024`, `2024/2025`, `2025/2026`, `2026/2027` — Semester Ganjil & Genap):**
     - Seluruh 15 kelas untuk Akbar dan Budi Santoso (`kelas_pengajar`, `materi`, `tugas`, `kuis`, `absensi`, dan `kehadiran`) kini dimiliki dan diajar oleh **`Ibu Nur Siti, S.Pd., M.Pd.` (`4400`)**, sekaligus membersihkan kaitan pengajar uji `4444` dari 15 kelas tersebut (akun `4444` tetap utuh di `kelas 1`).
   - **Data Presensi Lengkap:**
     - Setiap dari 15 kelas memiliki riwayat presensi `tertutup` milik `Ibu Nur Siti, S.Pd., M.Pd.` berisi status kehadiran Akbar dan Budi Santoso (`hadir`/`izin`), ditambah **3 kelas TA 2026/2027** dengan sesi presensi `terbuka` hari ini agar bisa dites langsung (total 46 baris sesi di endpoint `siswa/absensi/list.php`).
   - **Pembersihan Lampiran 2:**
     - Menghapus 3 kuis uji sampah di `kelas 1` (`besok`, `gvjvhvhjvh`, `kuis 1`) beserta relasinya di `soal_kuis`, `percobaan_kuis`, dan `jawaban_kuis`.

---

## 3. Pembaruan Backend (`backend/api/`)
- **`backend/api/kelas/create.php` *(perbaikan bug fatal)*:** Menutup blok `if ($executed)` / `try` sebelum `catch (PDOException $e)` pada baris 53 serta menambahkan respons JSON HTTP `201 Created` dengan payload `data` kelas baru agar Admin dapat membuat kelas tanpa error 500.
- **`backend/api/auth/login.php`:** Mengembalikan `email` dan `kode` dalam objek `session`.
- **Endpoint Siswa yang terhubung & diperluas:**
  - `backend/api/siswa/kelas/list.php`: Menambahkan `status_tahun_ajaran`, `total_materi`, `materi_selesai`, `progress_persen`.
  - `backend/api/siswa/materi/list.php`: Menambahkan `deskripsi`, `pertemuan`, metadata Tahun Ajaran/Semester, `sudah_dipelajari`, filter `?id_tahun_ajaran=`.
  - `backend/api/siswa/materi/selesai.php` *(baru)*: Toggle status selesai materi per siswa.
  - `backend/api/siswa/tugas/list.php`: Menambahkan metadata Tahun Ajaran/Semester & filter `?id_tahun_ajaran=`.
  - `backend/functions/kuis.php`: Menambahkan `id_tahun_ajaran`, `nama_tahun_ajaran`, `semester` di `fetchKuisForStudent()`.
  - `backend/api/siswa/absensi/list.php`: Membuat `?id_kelas=` opsional serta mengembalikan `id_kelas`, `nama_kelas`, `id_tahun_ajaran`, `nama_tahun_ajaran`, `semester`.
  - `backend/api/siswa/report.php` *(baru)*: Rekap capaian nilai & kehadiran nyata per Tahun Ajaran & Semester.

---

## 4. Pembaruan Frontend (CSS, Pengajar & Siswa)
1. **Hapus `background.jpg` & Kembalikan Background Semula:**
   - Menghapus `frontend/assets/images/background.jpg`.
   - Mengembalikan `frontend/assets/css/auth.css` (`.auth-wrapper`, `.auth-hero-section`, `.auth-hero-pattern`) dan `frontend/assets/css/kelas-detail.css` (`.lms-sidebar`, `.lms-sidebar-stars`) ke gradasi navy + pola bintang CSS original.
2. **Dashboard Pengajar (`frontend/pengajar/dashboard.html`):**
   - Menambahkan elemen jam real-time `#currentTimeText` di sebelah tanggal `#currentDateText` (otomatis diperbarui oleh `ui-common.js`).
3. **Pemisahan Dropdown Tahun Ajaran & Mata Pelajaran Siswa (Perbaikan Lampiran 1):**
   - Menambahkan dropdown terpisah `<select id="filterTahunAjaran...">` tepat di samping dropdown Mata Pelajaran pada 4 halaman:
     - `frontend/siswa/materi.html` (`#filterTahunAjaranMateri` + `#filterKelasMateri`)
     - `frontend/siswa/tugas.html` (`#filterTahunAjaranTugas` + `#filterKelasTugas`)
     - `frontend/siswa/kuis.html` (`#filterTahunAjaranKuis` + `#filterMapelKuis`)
     - `frontend/siswa/absensi.html` (`#filterTahunAjaranAbsensi` + `#filterMapelAbsensi`)
   - Membuat helper terpusat `SiswaCommon.bindTahunAjaranAndMapelFilter()` di `frontend/assets/js/siswa-common.js` yang dipakai oleh `siswa-materi-list.js`, `siswa-tugas-list.js`, `siswa-kuis-list.js`, dan `siswa-absensi.js`: memilih Tahun Ajaran otomatis menyaring opsi Mata Pelajaran sekaligus menyaring isi materi/tugas/kuis/absensi dan ringkasannya.
4. **Sidebar & Navigasi Siswa Lainnya:**
   - Menyeragamkan sidebar 7 menu (tanpa `Materi Pembelajaran`; materi diakses dari kartu `Kelas Saya` -> `materi.html`), sinkronisasi nama & email asli di sidebar/topbar, jam dashboard siswa, tombol Kembali/Selanjutnya, serta penghapusan label `(KKM Standar SMA: 75)` di halaman kuis.

---

## 5. Daftar Akun yang Dapat Digunakan Login (`lmsdb`)

### A. Akun Utama Simulasi 3-Role (Tersinkron Penuh: Admin <-> Ibu Nur Siti <-> Akbar & Budi)
| Role | Kode | Password | Nama | Email | Keterangan Sinkronisasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | `7700` | `1234` | Admin Sekolah | `admin.sekolah@lms.sch.id` | Kelola Tahun Ajaran (`2023/2024`–`2026/2027`), kelas, dan penugasan Pengajar/Siswa. |
| **Pengajar** | `4400` | `1234` | Ibu Nur Siti, S.Pd., M.Pd. | `nursiti@lms.sch.id` | Mengampu seluruh 15 kelas Akbar & Budi di semua Tahun Ajaran & Semester (Materi, Tugas, Kuis, Presensi). |
| **Siswa** | `3300` | `1234` | Akbar | `maxakbar19@gmail.com` | Terdaftar di seluruh 15 kelas Ibu Nur Siti (Kelas X–XII, TA `2023/2024`–`2026/2027`). |
| **Siswa** | `3301` | `1234` | Budi Santoso | `budisansss@gmail.com` | Terdaftar di seluruh 15 kelas yang sama dengan Akbar (data nilai & progres unik masing-masing). |

### B. Akun Bawaan Project Manager & Uji Lokal (Tetap Utuh)
| Role | Kode | Password | Nama | Email | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin** | `7777` | `admin` *(ref. developer PM)* | admin | `-` | Akun mode developer dari file PM. |
| **Admin** | `ADM001` | *(hash bawaan PM)* | Administrator LMS | `-` | Prefix `AD` (tidak terdaftar di `kodetb` untuk login standar; bawaan schema awal). |
| **Pengajar** | `4444` | `pengajar` *(ref. developer PM)* | pengajar | `-` | Hanya mengampu `kelas 1` bawaan PM (kuis uji sampah telah dibersihkan). |
| **Siswa** | `3333` | `siswa` *(ref. developer PM)* | siswa | `-` | Terdaftar di `kelas 1` bawaan PM. |
| **Siswa** | `3399` | *(uji lokal)* | rama | `-` | Baris uji lokal sebelumnya (email dikosongkan ke `NULL` agar unik untuk Akbar). |
