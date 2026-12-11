/*
================================================================================
LOKASI FILE : frontend/assets/js/admin-dashboard.js
GUNA FILE   : Logika halaman dashboard admin (frontend/admin/dashboard.html):
              - Card tanggal hari ini (hari dan tanggal dalam bahasa Indonesia,
                memakai jam perangkat, diperbarui otomatis saat lewat tengah malam)
              - Angka kartu statistik : Total Kelas, Total Pengajar, Total Siswa
              - Tabel "Kelas Terbaru"  : kelas yang paling akhir ditambahkan
              Data kartu dan tabel : GET ../../backend/api/admin/dashboard/stats.php
              Proteksi role admin dan tombol logout tetap ditangani skrip di
              dashboard.html; berkas ini hanya mengisi isi halaman.
              Bergantung pada: api.js dan auth.js.
================================================================================
*/

(function () {
    "use strict";

    if (!requireAuth("admin")) return;

    const API_STATS = "../../backend/api/admin/dashboard/stats.php";

    const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const BULAN = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text == null ? "" : String(text);
        return div.innerHTML;
    }

    function showMessage(text) {
        const el = document.getElementById("dashboardMessage");
        if (!el) return;
        el.hidden = false;
        el.textContent = text;
    }

    // ---------- Card tanggal hari ini ----------
    function renderToday() {
        const now = new Date();
        const dayEl = document.getElementById("todayDay");
        const dateEl = document.getElementById("todayDate");

        if (dayEl) dayEl.textContent = HARI[now.getDay()];
        if (dateEl) {
            dateEl.textContent = now.getDate() + " " + BULAN[now.getMonth()] + " " + now.getFullYear();
        }

        // Jadwalkan pembaruan berikutnya tepat sesudah tengah malam, supaya halaman
        // yang dibiarkan terbuka semalaman tidak menampilkan tanggal kemarin.
        const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
        setTimeout(renderToday, nextMidnight - now);
    }

    // ---------- Kartu statistik ----------
    function setStat(elementId, value) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.textContent = Number(value).toLocaleString("id-ID");
    }

    // ---------- Tabel kelas terbaru ----------
    function formatSemester(semester) {
        if (!semester) return "-";
        return semester.charAt(0).toUpperCase() + semester.slice(1);
    }

    function renderKelasTerbaru(rows) {
        const tbody = document.getElementById("kelasTerbaruBody");
        if (!tbody) return;

        if (!rows || rows.length === 0) {
            tbody.innerHTML = "<tr><td colspan=\"4\" class=\"lms-table-empty\">Belum ada data kelas.</td></tr>";
            return;
        }

        tbody.innerHTML = rows.map(function (item) {
            return (
                "<tr>" +
                "<td><strong>" + escapeHtml(item.nama_kelas) + "</strong></td>" +
                "<td>" + escapeHtml(item.nama_tahun_ajaran || "-") + "</td>" +
                "<td>" + escapeHtml(formatSemester(item.semester)) + "</td>" +
                "<td><a class=\"lms-table-link\" href=\"kelas-anggota.html?id_kelas=" +
                    encodeURIComponent(item.id_kelas) + "\">Atur Anggota</a></td>" +
                "</tr>"
            );
        }).join("");
    }

    async function loadDashboard() {
        try {
            const result = await apiRequest(API_STATS, { method: "GET" });
            const data = result.data || {};

            setStat("statTotalKelas", data.total_kelas || 0);
            setStat("statTotalPengajar", data.total_pengajar || 0);
            setStat("statTotalSiswa", data.total_siswa || 0);
            renderKelasTerbaru(data.kelas_terbaru || []);
        } catch (error) {
            showMessage(error.message || "Gagal memuat data dashboard.");

            const tbody = document.getElementById("kelasTerbaruBody");
            if (tbody) {
                tbody.innerHTML = "<tr><td colspan=\"4\" class=\"lms-table-empty\">Gagal memuat data.</td></tr>";
            }
        }
    }

    renderToday();
    loadDashboard();
})();