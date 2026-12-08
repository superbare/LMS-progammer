/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-dashboard.js
GUNA FILE   : Hanya untuk dashboard pengajar (frontend/pengajar/dashboard.html).
              Menampilkan daftar kelas yang diajar, dengan filter tahun ajaran dan semester.
              - Daftar tahun ajaran (isi pilihan filter) : GET ../../backend/api/tahun_ajaran/list.php
              - Daftar kelas (sudah mendukung filter)    : GET ../../backend/api/pengajar/kelas/list.php
                                                           ?id_tahun_ajaran=..&semester=ganjil|genap
              Filter awal (sebelum pengajar mengubahnya) = tahun ajaran dan semester sekarang:
                Tahun ajaran sekarang : yang rentang tanggalnya memuat hari ini (tanggal_mulai
                                        sampai tanggal_selesai). Bila beberapa, pilih yang statusnya
                                        aktif lalu yang tanggal mulainya paling baru. Bila tidak ada
                                        yang memuat hari ini, pilih tahun ajaran berstatus aktif
                                        terbaru, atau yang terbaru bila tidak ada yang aktif.
                Semester sekarang     : paruh pertama rentang tahun ajaran = Ganjil, paruh kedua =
                                        Genap (dibagi tepat di tengah rentang tanggalnya).
              Hari ini menurut jam perangkat. Pilihan "Semua" tidak memfilter.
              Bila daftar tahun ajaran gagal dimuat atau kosong, semua kelas tetap ditampilkan
              tanpa filter. Kelas yang belum punya tahun ajaran atau semester hanya muncul
              bila filter yang bersangkutan "Semua".
              Setiap kelas punya tombol "Buka Kelas" ke kelas-detail.html?id_kelas=..
              (materi, tugas, kuis, dan absensi dikelola di dalam halaman kelas itu).
              Tampilan tabel tidak diubah (tetap 4 kolom: No, Nama Kelas, Jumlah Siswa, Aksi).
              Bila elemen filter (#filterTahunAjaran dan #filterSemester) tidak ada di HTML,
              semua kelas tetap ditampilkan tanpa filter.
              Perubahan: filter tahun ajaran dan semester dengan nilai awal sekarang. Daftar
                         yang sudah difilter tidak lagi disimpan ke cache kelas, karena cache
                         dipakai halaman lain sebagai daftar lengkap.
================================================================================
*/

(function () {
    "use strict";

    if (!PengajarCommon.initPage()) return;

    const API_TAHUN_AJARAN = "../../backend/api/tahun_ajaran/list.php";
    const COLUMN_COUNT = 4;

    const tbody = document.getElementById("kelasTableBody");
    const tahunSelect = document.getElementById("filterTahunAjaran");
    const semesterSelect = document.getElementById("filterSemester");
    if (!tbody) return;

    let tahunAjaranList = [];

    // Penanda permintaan terakhir: respons dari permintaan lama (mis. filter diganti cepat-cepat)
    // diabaikan supaya tabel tidak menampilkan hasil filter sebelumnya.
    let requestCounter = 0;

    function pad2(number) {
        return String(number).padStart(2, "0");
    }

    // Tanggal hari ini menurut jam perangkat, format YYYY-MM-DD.
    function getTodayDate() {
        const now = new Date();
        return now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
    }

    // Nomor hari (UTC) dari teks YYYY-MM-DD, untuk menghitung titik tengah rentang.
    function dayNumber(ymd) {
        const parts = String(ymd).split("-").map(Number);
        return Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000;
    }

    // Tahun ajaran sekarang (lihat aturan di komentar atas). null bila daftar kosong.
    function pickCurrentTahunAjaran(list, today) {
        if (list.length === 0) return null;

        const containing = list.filter(function (item) {
            return item.tanggal_mulai <= today && today <= item.tanggal_selesai;
        });
        const active = list.filter(function (item) {
            return item.status === "aktif";
        });
        const pool = containing.length > 0 ? containing : (active.length > 0 ? active : list);

        return pool.slice().sort(function (a, b) {
            if (a.status !== b.status) return a.status === "aktif" ? -1 : 1;
            return a.tanggal_mulai < b.tanggal_mulai ? 1 : -1;
        })[0];
    }

    // Semester sekarang: sebelum titik tengah rentang tahun ajaran = ganjil, sesudahnya = genap.
    function pickCurrentSemester(tahunAjaran, today) {
        const middle = (dayNumber(tahunAjaran.tanggal_mulai) + dayNumber(tahunAjaran.tanggal_selesai)) / 2;
        return dayNumber(today) < middle ? "ganjil" : "genap";
    }

    function formatSemester(semester) {
        if (!semester) return "-";
        return semester.charAt(0).toUpperCase() + semester.slice(1);
    }

    // Mengisi pilihan tahun ajaran, lalu menetapkan nilai awal filter ke periode sekarang.
    async function loadFilters() {
        // Elemen filter belum ada di HTML: lewati, kelas ditampilkan tanpa filter.
        if (!tahunSelect || !semesterSelect) return;

        try {
            const result = await apiRequest(API_TAHUN_AJARAN, { method: "GET" });
            tahunAjaranList = result.data || [];
        } catch (error) {
            // Filter tetap bisa dipakai dengan pilihan "Semua"; daftar kelas tetap tampil.
            tahunAjaranList = [];
            return;
        }

        tahunSelect.innerHTML =
            "<option value=\"\">Semua Tahun Ajaran</option>" +
            tahunAjaranList.map(function (item) {
                const label = item.nama_tahun_ajaran + (item.status === "aktif" ? " (aktif)" : "");
                return "<option value=\"" + parseInt(item.id_tahun_ajaran, 10) + "\">" +
                    PengajarCommon.escapeHtml(label) + "</option>";
            }).join("");

        const today = getTodayDate();
        const current = pickCurrentTahunAjaran(tahunAjaranList, today);
        if (!current) return;

        tahunSelect.value = String(current.id_tahun_ajaran);
        semesterSelect.value = pickCurrentSemester(current, today);
    }

    // Teks periode untuk pesan "tidak ada kelas", mis. "2026/2027, semester Ganjil".
    function describeFilter() {
        const parts = [];

        if (tahunSelect && tahunSelect.value) {
            const found = tahunAjaranList.filter(function (item) {
                return String(item.id_tahun_ajaran) === tahunSelect.value;
            })[0];
            if (found) parts.push(found.nama_tahun_ajaran);
        }
        if (semesterSelect && semesterSelect.value) {
            parts.push("semester " + formatSemester(semesterSelect.value));
        }

        return parts.join(", ");
    }

    async function loadKelasDashboard() {
        const thisRequest = ++requestCounter;
        tbody.innerHTML = "<tr><td colspan=\"" + COLUMN_COUNT + "\">Memuat data...</td></tr>";

        const params = [];
        if (tahunSelect && tahunSelect.value) params.push("id_tahun_ajaran=" + encodeURIComponent(tahunSelect.value));
        if (semesterSelect && semesterSelect.value) params.push("semester=" + encodeURIComponent(semesterSelect.value));
        const url = PengajarCommon.API_KELAS_LIST + (params.length > 0 ? "?" + params.join("&") : "");

        try {
            const result = await apiRequest(url, { method: "GET" });
            if (thisRequest !== requestCounter) return;

            const rows = result.data || [];
            const statKelasEl = document.getElementById("statPengajarKelas");
            if (statKelasEl) statKelasEl.textContent = String(rows.length);

            if (rows.length === 0) {
                const filterText = describeFilter();
                tbody.innerHTML = "<tr><td colspan=\"" + COLUMN_COUNT + "\">" +
                    (filterText
                        ? "Tidak ada kelas yang Anda ajar pada " + PengajarCommon.escapeHtml(filterText) +
                          ". Ubah filter untuk melihat kelas dari periode lain."
                        : "Anda belum ditugaskan ke kelas manapun.") +
                    "</td></tr>";
                return;
            }

            tbody.innerHTML = rows.map(function (item, index) {
                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.nama_kelas) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.jumlah_siswa) + "</td>" +
                    "<td><a class=\"btn btn-sm btn-primary fw-semibold\" style=\"border-radius: 8px;\" href=\"kelas-detail.html?id_kelas=" + encodeURIComponent(item.id_kelas) +
                    "\">Buka Kelas &rarr;</a></td>" +
                    "</tr>"
                );
            }).join("");
        } catch (error) {
            if (thisRequest !== requestCounter) return;

            tbody.innerHTML = "<tr><td colspan=\"" + COLUMN_COUNT + "\">Gagal memuat: " +
                PengajarCommon.escapeHtml(error.message) + "</td></tr>";
        }
    }

    async function loadDashboardCounters() {
        const setTxt = function (id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };
        try {
            const [materiRes, kuisRes, absRes] = await Promise.all([
                apiRequest("../../backend/api/pengajar/materi/list.php", { method: "GET" }).catch(function () { return { data: [] }; }),
                apiRequest("../../backend/api/kuis/list.php", { method: "GET" }).catch(function () { return { data: [] }; }),
                apiRequest("../../backend/api/pengajar/absensi/list.php", { method: "GET" }).catch(function () { return { data: { sesi: [] } }; })
            ]);
            const materiCount = Array.isArray(materiRes.data) ? materiRes.data.length : 0;
            const kuisTerbitCount = (Array.isArray(kuisRes.data) ? kuisRes.data : []).filter(function (q) {
                return q.status === "terbit";
            }).length;
            const sesiList = absRes.data && Array.isArray(absRes.data.sesi) ? absRes.data.sesi : [];
            const absOpenCount = sesiList.filter(function (s) { return s.status === "terbuka"; }).length;

            setTxt("statPengajarMateri", materiCount);
            setTxt("statPengajarKuis", kuisTerbitCount);
            setTxt("statPengajarAbsensi", absOpenCount);
        } catch (e) {
            // abaikan
        }
    }

    if (tahunSelect) tahunSelect.addEventListener("change", loadKelasDashboard);
    if (semesterSelect) semesterSelect.addEventListener("change", loadKelasDashboard);

    // Filter diisi dulu (nilai awal = periode sekarang), baru daftar kelas dimuat.
    loadFilters().then(loadKelasDashboard);
    loadDashboardCounters();
})();