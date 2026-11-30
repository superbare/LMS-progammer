/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-mapel.js
GUNA FILE   : Halaman Kelas Saya (frontend/siswa/mapel.html).
              - Mengambil daftar Tahun Ajaran (tahun_ajaran/list.php)
              - Memfilter kelas/mata pelajaran siswa per Tahun Ajaran & Semester
                lewat GET ../../backend/api/siswa/kelas/list.php
              - Menampilkan progres belajar nyata per kelas dan mengarahkan klik
                kartu langsung ke halaman Materi Pembelajaran (materi.html?id_kelas=)
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        tahunAjaran: "../../backend/api/tahun_ajaran/list.php",
        kelasList:   "../../backend/api/siswa/kelas/list.php"
    };

    const taSelect = document.getElementById("filterTahunAjaranMapel");
    const semesterSelect = document.getElementById("filterSemesterMapel");
    const gridEl = document.getElementById("mapelGrid");
    const subtitleEl = document.getElementById("mapelSubtitle");

    if (!gridEl) return;

    function formatSemesterLabel(sem) {
        if (!sem) return "";
        return sem.charAt(0).toUpperCase() + sem.slice(1);
    }

    function renderKelasCards(rows) {
        if (!rows || rows.length === 0) {
            gridEl.innerHTML =
                '<div class="lms-data-card p-4 text-center text-muted" style="grid-column: 1 / -1;">' +
                "Belum ada kelas atau mata pelajaran pada filter Tahun Ajaran &amp; Semester yang dipilih." +
                "</div>";
            return;
        }

        gridEl.innerHTML = rows.map(function (item) {
            const pct = Number(item.progress_persen || 0);
            const taText = item.nama_tahun_ajaran ? ("TA " + item.nama_tahun_ajaran) : "Umum";
            const semText = item.semester ? (" • " + formatSemesterLabel(item.semester)) : "";
            const totalMateri = Number(item.total_materi || 0);
            const doneMateri = Number(item.materi_selesai || 0);

            return (
                '<a href="materi.html?id_kelas=' + encodeURIComponent(item.id_kelas) + '" class="lms-mapel-card">' +
                '<div class="lms-mapel-card-header">' +
                '<div>' + SiswaCommon.escapeHtml(item.nama_kelas) + "</div>" +
                '<div class="mt-1 fw-normal" style="font-size: 0.74rem; opacity: 0.85;">' +
                SiswaCommon.escapeHtml(taText + semText) +
                "</div>" +
                "</div>" +
                '<div class="lms-mapel-card-body">' +
                '<div class="lms-mapel-progress-track">' +
                '<div class="lms-mapel-progress-bar" style="width: ' + pct + '%;"></div>' +
                "</div>" +
                '<div class="d-flex justify-content-between align-items-center lms-mapel-progress-label">' +
                "<span>" + pct + "% Selesai</span>" +
                '<span class="text-muted fw-normal">' + doneMateri + "/" + totalMateri + " Materi</span>" +
                "</div>" +
                "</div>" +
                "</a>"
            );
        }).join("");
    }

    async function loadKelas() {
        SiswaCommon.hideMessage("mapelMessage");
        gridEl.innerHTML = '<div class="text-muted small">Memuat daftar kelas dan mata pelajaran...</div>';

        const queryParts = [];
        const taVal = taSelect ? taSelect.value : "";
        const semVal = semesterSelect ? semesterSelect.value : "";

        if (taVal && taVal !== "all") {
            queryParts.push("id_tahun_ajaran=" + encodeURIComponent(taVal));
        }
        if (semVal) {
            queryParts.push("semester=" + encodeURIComponent(semVal));
        }

        const url = API.kelasList + (queryParts.length ? ("?" + queryParts.join("&")) : "");

        try {
            const res = await apiRequest(url, { method: "GET" });
            const rows = res.data || [];

            if (subtitleEl && taSelect) {
                const selectedOpt = taSelect.options[taSelect.selectedIndex];
                const taLabel = selectedOpt ? selectedOpt.textContent : "";
                subtitleEl.textContent = "Menampilkan " + rows.length + " mata pelajaran • " + taLabel;
            }

            renderKelasCards(rows);
        } catch (error) {
            gridEl.innerHTML = '<div class="text-danger small">Gagal memuat daftar mata pelajaran.</div>';
            SiswaCommon.showMessage("mapelMessage", error.message || "Gagal mengambil daftar kelas.", "error");
        }
    }

    async function init() {
        if (taSelect) {
            try {
                const res = await apiRequest(API.tahunAjaran, { method: "GET" });
                const list = res.data || [];
                const activeTa = list.find(function (t) { return t.status === "aktif"; }) || list[0];

                let optionsHtml = list.map(function (t) {
                    const isActive = activeTa && Number(t.id_tahun_ajaran) === Number(activeTa.id_tahun_ajaran);
                    const suffix = t.status === "aktif" ? " (Aktif)" : "";
                    return (
                        '<option value="' + SiswaCommon.escapeHtml(t.id_tahun_ajaran) + '"' +
                        (isActive ? " selected" : "") + ">" +
                        "TA " + SiswaCommon.escapeHtml(t.nama_tahun_ajaran + suffix) +
                        "</option>"
                    );
                }).join("");

                optionsHtml += '<option value="all">Semua Tahun Ajaran</option>';
                taSelect.innerHTML = optionsHtml;

                taSelect.addEventListener("change", loadKelas);
            } catch (e) {
                taSelect.innerHTML = '<option value="all">Semua Tahun Ajaran</option>';
            }
        }

        if (semesterSelect) {
            semesterSelect.addEventListener("change", loadKelas);
        }

        loadKelas();
    }

    init();
})();
