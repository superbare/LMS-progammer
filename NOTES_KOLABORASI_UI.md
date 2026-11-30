# Panduan & Catatan Kolaborasi UI (Khusus Desainer / Frontend UI)

Dokumen ini dibuat agar perubahan **UI/Tampilan** dapat dikerjakan dengan aman tanpa merusak fungsi **JavaScript, Backend PHP, dan Database** yang akan disambungkan dan dikelola terpisah.

---

## 1. Pembagian Tugas Tegas
- **Bagian Kamu (UI Only):**
  - Hanya mengedit tata letak, warna, tipografi, komponen visual, dan responsivitas pada:
    - `frontend/**/*.html`
    - `frontend/assets/css/*.css`
    - `frontend/assets/images/` (gambar & ikon Figma)
  - **DILARANG** mengubah atau menghapus logika pada folder `frontend/assets/js/`, `backend/`, dan `database/`.
- **Bagian Pemilik Repo (Integrasi Sistem):**
  - Mengelola dan menambahkan seluruh logika **JavaScript (`frontend/assets/js/*.js`)**, **Backend API (`backend/`)**, dan **Migrasi Database (`database/`)**.

---

## 2. Aturan Wajib Saat Mengedit HTML & CSS
1. **Jangan Hapus atau Ubah `id="..."` yang Sudah Ada:**
   - Seluruh script JavaScript mengambil elemen berdasarkan `id` (contoh: `#createKelasForm`, `#kelasTableBody`, `#soalContainer`, `#kuisTimer`, `#btnSimpan`, `#logoutButton`, dsb.).
   - Kamu bebas memindahkan posisi elemen atau mengubah pembungkus `div`/Bootstrap-nya, **asalkan `id` dan atribut `name` input tetap ada**.
2. **Jangan Hapus Tag `<script src="...">` di Bagian Bawah HTML:**
   - Pastikan urutan pemanggilan `bootstrap.bundle.min.js`, `api.js`, `auth.js`, `*-common.js`, script fitur halaman, dan `ui-common.js` tetap utuh sebelum `</body>`.
3. **Dilarang Menulis JavaScript Inline di HTML:**
   - Jangan menulis `<script> ... </script>` langsung di file HTML dan jangan menambahkan `onclick="..."`.
   - Untuk modal/dropdown standar, gunakan atribut Bootstrap 5 (`data-bs-toggle`, `data-bs-target`). Jika butuh interaksi tombol baru, cukup beri `id` yang jelas lalu catat di pesan commit/chat agar disambungkan ke `ui-common.js` atau JS modul.
4. **Pertahankan Class Tombol Dinamis dari JavaScript:**
   - Banyak tombol di tabel (seperti `Tutup`, `Publish`, `Hapus`, `Atur Tahun Ajaran`, `Kelola soal`, `Hadir`, `Izin`) dibuat otomatis oleh JavaScript. Styling seluruh tombol tersebut ada di bagian bawah `frontend/assets/css/kelas-detail.css` — jangan hapus class-class tersebut.
5. **Aset Gambar & Background:**
   - Simpan ikon/gambar baru di `frontend/assets/images/` dengan nama huruf kecil tanpa spasi atau simbol aneh (contoh: `icon-materi.png`).
   - Pastikan ukuran gambar terkompresi ringan (< 500 KB).

---

## 3. Daftar `id` Kritis per Modul (Wajib Tetap Ada di HTML)

### A. Global (Semua Halaman Admin, Pengajar, Siswa)
- `#appSidebar`, `#menuToggle`, `#welcomeText`
- `#openLogoutModal`, `#logoutButton`, `#btnBatalLogout`, `#btnKonfirmasiLogout`
- `#logoutModalBackdrop` (Admin/Pengajar) atau `#modalLogout` (Siswa)
- `#notifDropdown`, `#userDropdown`, `#topbarLogoutTrigger`

### B. Modul Admin (`frontend/admin/`)
- `dashboard.html`: `#dashboardMessage`, `#todayDay`, `#todayDate`, `#statTotalKelas`, `#statTotalPengajar`, `#statTotalSiswa`, `#kelasTerbaruBody`
- `kelas.html`: `#createKelasForm`, `#namaKelas`, `#kelasTahunAjaran`, `#kelasSemester`, `#createKelasButton`, `#kelasTableBody`, `#aturTahunPanel`, `#aturTahunForm`, `#aturIdKelas`, `#aturKelasNama`, `#aturTahunAjaran`, `#aturSemester`, `#aturTahunSimpan`, `#aturTahunBatal`, `#aturTahunMessage`
- `tahun-ajaran.html`: `#tahunAjaranForm`, `#idTahunAjaran`, `#namaTahunAjaran`, `#tanggalMulai`, `#tanggalSelesai`, `#statusTahun`, `#simpanTahunButton`, `#batalUbahButton`, `#tahunMessage`, `#tahunTableBody`
- `pengguna.html`: `#pilihRoleTambah`, `#createPengajarForm`, `#kodePengajar`, `#namaPengajar`, `#emailPengajar`, `#passwordPengajar`, `#createPengajarButton`, `#createSiswaForm`, `#kodeSiswa`, `#namaSiswa`, `#emailSiswa`, `#passwordSiswa`, `#createSiswaButton`, `#pengajarTableBody`, `#siswaTableBody`
- `anggota-kelas.html`: `#assignPengajarForm`, `#idKelas`, `#idPengajar`, `#assignPengajarButton`, `#assignSiswaForm`, `#idSiswa`, `#assignSiswaButton`, `#assignPengajarMessage`, `#assignSiswaMessage`, `#penugasanTableBody`

### C. Modul Pengajar (`frontend/pengajar/`)
- `dashboard.html`: `#filterTahunAjaran`, `#filterSemester`, `#kelasTableBody`
- `kelas-detail.html`: `#kelasTitle`, `#kelasSummary`, `#kelasMessage`, `#kelasTabs`, `#tab-aktivitas`, `#tab-absensi`, `#panel-aktivitas`, `#panel-absensi`, `#buat-materi`, `#buat-tugas`, `#buat-kuis`, `#feedMessage`, `#feedList`, `#openAbsensiForm`, `#absensiTanggal`, `#absensiMode`, `#absensiJamBuka`, `#absensiJamTutup`, `#openAbsensiButton`, `#absensiReportLink`, `#absensiTableBody`, `#attendanceSection`, `#attendanceMeta`, `#attendanceStat`, `#attendanceMarkAllButton`, `#attendanceTableBody`, `#attendanceSaveButton`
- `kuis.html` & `kuis-soal.html`: `#createKuisForm`, `#kuisJudul`, `#kuisKelas`, `#kuisDurasi`, `#kuisWaktuMulai`, `#kuisWaktuSelesai`, `#kuisDeskripsi`, `#createKuisButton`, `#kuisTableBody`, `#createSoalForm`, `#tipeSoal`, `#poinSoal`, `#teksSoal`, `#blokPilihanGanda`, `#pilihanA`–`#pilihanD`, `#kunciJawaban`, `#createSoalButton`, `#soalTableBody`, `#backToKelasLink`
- `materi.html`, `tugas.html`, `absensi.html`, `absensi-report.html`, `materi-detail.html`, `tugas-detail.html`: pertahankan seluruh `id` form, filter, `#reportTableHead`, `#reportTableBody`, `#submissionTableBody`, dan alert message.

### D. Modul Siswa (`frontend/siswa/`)
- `dashboard.html`: `#dashboardMessage`, `#statKuis`, `#statMateri`, `#statTugas`, `#statAbsensi`
- `materi.html` & `materi-detail.html`: `#filterKelasMateri`, `#materiTableBody`, `#materiMessage`, `#dJudul`, `#dTipe`, `#dDeskripsi`, `#btnTandaiSelesai`
- `tugas.html`, `tugas-detail.html`, `tugas-submit.html`: `#filterKelasTugas`, `#tugasTableBody`, `#uploadIdTugas`, `#pengumpulanForm`, `#realFileInput`, `#inputCatatan`, `#inputJawabanTeks`
- `kuis.html` & `kuis-kerjakan.html`: `#filterMapelKuis`, `#kuisJudul`, `#kuisTimer`, `#backToKelasLink`, `#kuisMessage`, `#kuisForm`, `#soalContainer`, `#submitKuisButton`, `#idPercobaan`
- `absensi.html`: `#filterMapelAbsensi`, `#btnHadirHariIni`, `#hadirForm`, `#idAbsensi`, `#hadirButton`, `#hadirMessage`, `#modalIzinAbsensi`, `#izinJenis`, `#izinCatatan`, `#btnKirimIzin`
- `report.html`: `#filterSemesterReport`, `#btnCetakRapor`

---

## 4. Catatan Fitur UI yang Sengaja Disiapkan (Menunggu Sambungan Backend/DB/JS)
Fitur di bawah ini UI-nya sudah disiapkan sesuai konsep **LMS SMA**, namun datanya saat ini masih *placeholder / empty-state* dan **akan disambungkan ke Backend, DB, dan JS oleh pemilik repo**:
1. **Admin — Daftar Penugasan Aktif (`anggota-kelas.html`):** Menunggu endpoint `list`, `edit`, dan `delete` penugasan pengajar/siswa.
2. **Pengajar — Tab Import File / Link Soal (`kuis-soal.html`):** Menunggu penambahan kolom & endpoint import soal massal.
3. **Siswa — Pertemuan & Status Dipelajari (`materi.html`, `materi-detail.html`, `tugas.html`):** Menunggu penambahan kolom `pertemuan` dan tabel `materi_dibaca`.
4. **Siswa — Sinkronisasi Penuh `absensi.html` & `report.html`:** Menunggu penyambungan API `siswa/absensi/list.php` + `hadir.php` (izin/catatan) serta pembuatan endpoint baru `siswa/report.php` (termasuk perhitungan KKM 75 dan semester).

---

## 5. Aturan Git Sebelum Push
- Jangan meng-commit file sistem atau folder konfigurasi IDE seperti `.DS_Store` dan `.continue/`.
- Gunakan perintah spesifik saat staging, misalnya:
  ```bash
  git add frontend/ NOTES_KOLABORASI_UI.md
  git commit -m "ui: deskripsi perubahan tampilan"
  ```
- Selalu kerjakan di branch fitur yang ditentukan, **jangan langsung commit/push ke `main`**.
