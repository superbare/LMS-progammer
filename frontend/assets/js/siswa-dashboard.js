/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-dashboard.js
GUNA FILE   : Dashboard siswa (frontend/siswa/dashboard.html):
              - Inisialisasi sambutan + proteksi role (SiswaCommon.initPage)
              - Mengisi angka empat kartu statistik dari
                GET ../../backend/api/siswa/dashboard/stats.php :
                  Kuis    -> kuis_berlangsung    (kuis dibuka yang belum selesai dikerjakan)
                  Materi  -> total_materi        (semua materi di kelas saya)
                  Tugas   -> tugas_berlangsung   (tugas berlangsung yang belum dikumpulkan)
                  Absensi -> absensi_berlangsung (sesi absensi terbuka yang belum diisi)
              Angka Kuis, Tugas, dan Absensi berkurang setelah siswa mengerjakan atau
              mengisinya (dihitung ulang setiap halaman dimuat).
              Tidak memuat logika absensi/tugas/materi/kuis itu sendiri.
              Bergantung pada: api.js, auth.js, siswa-common.js.
              Perubahan: menambah pengisian angka kartu statistik.
================================================================================
*/

(function () {
    "use strict";

    const API_STATS = "../../backend/api/siswa/dashboard/stats.php";

    const user = SiswaCommon.initPage();
    if (!user) return;

    function setStat(elementId, value) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = Number(value || 0).toLocaleString("id-ID");
    }

    async function loadStats() {
        try {
            const result = await apiRequest(API_STATS, { method: "GET" });
            const data = result.data || {};

            setStat("statKuis", data.kuis_berlangsung);
            setStat("statMateri", data.total_materi);
            setStat("statTugas", data.tugas_berlangsung);
            setStat("statAbsensi", data.absensi_berlangsung);
        } catch (error) {
            // Angka tetap "—" bila gagal; sambutan dan menu lain tidak terganggu.
            SiswaCommon.showMessage(
                "dashboardMessage",
                error.message || "Gagal memuat ringkasan dashboard.",
                "error"
            );
        }
    }

    loadStats();
})();