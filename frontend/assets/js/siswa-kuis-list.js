/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-kuis-list.js
GUNA FILE   : Halaman Daftar Kuis Siswa (frontend/siswa/kuis.html).
              Endpoint:
                GET ../../backend/api/kuis/tersedia.php
                GET ../../backend/api/siswa/kelas/list.php
              Mengisi daftar kartu kuis nyata, statistik kuis, dropdown filter
              mata pelajaran, dan tab status (Semua/Tersedia/Selesai/Lewat Waktu).
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        tersedia:  "../../backend/api/kuis/tersedia.php",
        kelasList: "../../backend/api/siswa/kelas/list.php"
    };

    const cardsContainer = document.getElementById("kuisCardsContainer");
    const tbody = document.getElementById("kuisTableBody");
    const filterTahunEl = document.getElementById("filterTahunAjaranKuis");
    const filterMapel = document.getElementById("filterMapelKuis");
    const tabsContainer = document.getElementById("kuisStatusTabs");

    if (!cardsContainer && !tbody) return;

    let allRows = [];
    let activeTab = "semua";
    let currentFilterState = { idKelas: "", allowedKelasIds: null };

    function categorizeKuis(item) {
        const done = item.status_pengerjaan === "selesai" || item.status_pengerjaan === "menunggu_penilaian";
        if (done) return "selesai";
        if (item.ketersediaan === "dibuka" || item.status_pengerjaan === "sedang_dikerjakan") return "tersedia";
        if (item.ketersediaan === "belum_dimulai") return "tersedia";
        return "terlewat";
    }

    function updateSummaryStats(rows) {
        let total = rows.length;
        let tersedia = 0;
        let selesai = 0;
        let lewat = 0;

        rows.forEach(function (q) {
            const cat = categorizeKuis(q);
            if (cat === "selesai") selesai++;
            else if (cat === "terlewat") lewat++;
            else if (q.ketersediaan === "dibuka" || q.status_pengerjaan === "sedang_dikerjakan") tersedia++;
        });

        const setVal = function (id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };
        setVal("statTotalKuis", total);
        setVal("statKuisTersedia", tersedia);
        setVal("statKuisSelesai", selesai);
        setVal("statKuisLewat", lewat);
    }

    function getNilaiPersen(item) {
        if (item.status_pengerjaan !== "selesai" || item.nilai_total === null) return null;
        const tp = Number(item.total_poin || 0);
        if (tp <= 0) return Number(item.nilai_total);
        return Math.round((Number(item.nilai_total) / tp) * 100);
    }

    function filterRowsByScope() {
        const selectedKelasId = currentFilterState.idKelas || (filterMapel ? filterMapel.value : "");
        const allowed = currentFilterState.allowedKelasIds;

        return allRows.filter(function (item) {
            if (selectedKelasId) {
                return String(item.id_kelas) === String(selectedKelasId);
            }
            if (allowed) {
                return allowed.has(String(item.id_kelas));
            }
            return true;
        });
    }

    function renderCards() {
        const scopedRows = filterRowsByScope();
        const filtered = scopedRows.filter(function (item) {
            const cat = categorizeKuis(item);
            return activeTab === "semua" || cat === activeTab;
        });

        updateSummaryStats(scopedRows);

        if (cardsContainer) {
            if (filtered.length === 0) {
                cardsContainer.innerHTML =
                    '<div class="lms-data-card p-4 text-center text-muted small">' +
                    "Belum ada kuis pada kategori atau mata pelajaran ini." +
                    "</div>";
            } else {
                cardsContainer.innerHTML = filtered.map(function (item, idx) {
                    const iconColors = ["lms-kuis-icon-blue", "lms-kuis-icon-magenta", "lms-kuis-icon-cyan", "lms-kuis-icon-green"];
                    const iconBoxClass = iconColors[idx % iconColors.length];
                    const cat = categorizeKuis(item);
                    const detailHref = "kuis-detail.html?id_kuis=" + encodeURIComponent(item.id_kuis) +
                        "&id_kelas=" + encodeURIComponent(item.id_kelas);

                    let statusBadge = "";
                    let actionHtml = "";

                    if (cat === "selesai") {
                        const nilai100 = getNilaiPersen(item);
                        const labelNilai = nilai100 !== null ? ("Selesai • Nilai: " + nilai100) : "Menunggu Nilai";
                        statusBadge = '<span class="badge bg-light text-secondary border small mb-2 d-inline-block">' + labelNilai + "</span>";
                        actionHtml = '<a href="' + detailHref + '" class="btn btn-sm btn-outline-primary fw-semibold px-3 py-1" style="border-radius: 6px;">Lihat Hasil &rarr;</a>';
                    } else if (item.status_pengerjaan === "sedang_dikerjakan") {
                        statusBadge = '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle small mb-2 d-inline-block">Sedang Berjalan</span>';
                        actionHtml = '<a href="kuis-kerjakan.html?id_kuis=' + encodeURIComponent(item.id_kuis) + "&id_kelas=" + encodeURIComponent(item.id_kelas) + '" class="btn btn-sm btn-warning fw-bold px-3 py-1" style="border-radius: 6px;">Lanjutkan &rarr;</a>';
                    } else if (item.ketersediaan === "dibuka") {
                        statusBadge = '<span class="badge bg-success-subtle text-success border border-success-subtle small mb-2 d-inline-block">Tersedia</span>';
                        actionHtml = '<a href="' + detailHref + '" class="btn btn-sm btn-primary fw-bold px-3 py-1" style="border-radius: 6px;">Kerjakan &rarr;</a>';
                    } else if (item.ketersediaan === "belum_dimulai") {
                        statusBadge = '<span class="badge bg-info-subtle text-info border border-info-subtle small mb-2 d-inline-block">Belum Dibuka</span>';
                        actionHtml = '<a href="' + detailHref + '" class="btn btn-sm btn-outline-secondary fw-semibold px-3 py-1" style="border-radius: 6px;">Detail</a>';
                    } else {
                        statusBadge = '<span class="badge bg-danger-subtle text-danger border border-danger-subtle small mb-2 d-inline-block">Lewat Waktu</span>';
                        actionHtml = '<a href="' + detailHref + '" class="btn btn-sm btn-light border text-muted px-3 py-1" style="border-radius: 6px; font-size: 0.8rem;">Tidak Tersedia</a>';
                    }

                    const batas = item.waktu_selesai ? SiswaCommon.formatWaktuPendek(item.waktu_selesai) : "Tidak dibatasi";

                    return (
                        '<div class="lms-kuis-card" data-kelas="' + SiswaCommon.escapeHtml(item.id_kelas) + '">' +
                        '<div class="lms-kuis-left">' +
                        '<div class="lms-kuis-icon-box ' + iconBoxClass + '">' +
                        '<img src="../assets/images/figma/icon-quiz.png" alt="Kuis" width="28" height="28" class="object-fit-contain">' +
                        "</div>" +
                        "<div>" +
                        '<span class="badge bg-primary-subtle text-primary border border-primary-subtle small fw-semibold mb-1">' +
                        SiswaCommon.escapeHtml(item.nama_kelas || "-") +
                        "</span>" +
                        '<h3 class="h6 fw-bold text-dark mb-2">' + SiswaCommon.escapeHtml(item.judul) + "</h3>" +
                        '<div class="d-flex flex-wrap gap-3 text-secondary small">' +
                        '<span class="d-inline-flex align-items-center gap-1"><img src="../assets/images/figma/icon-calendar.png" alt="" width="15" height="15"> ' + SiswaCommon.escapeHtml(batas) + "</span>" +
                        '<span class="d-inline-flex align-items-center gap-1"><img src="../assets/images/figma/icon-text.png" alt="" width="15" height="15"> ' + Number(item.jumlah_soal || 0) + " Soal</span>" +
                        '<span class="d-inline-flex align-items-center gap-1"><img src="../assets/images/figma/icon-clock.png" alt="" width="15" height="15"> ' + Number(item.durasi_menit || 0) + " Menit</span>" +
                        "</div>" +
                        "</div>" +
                        "</div>" +
                        '<div class="text-end ps-3">' +
                        statusBadge +
                        "<div>" + actionHtml + "</div>" +
                        "</div>" +
                        "</div>"
                    );
                }).join("");
            }
        }

        if (tbody) {
            tbody.innerHTML = filtered.map(function (item, index) {
                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    "<td>" + SiswaCommon.escapeHtml(item.judul) + "</td>" +
                    "<td>" + SiswaCommon.escapeHtml(item.nama_kelas) + "</td>" +
                    "<td>" + SiswaCommon.escapeHtml(item.durasi_menit) + " menit</td>" +
                    "<td>" + SiswaCommon.escapeHtml(item.status_pengerjaan) + "</td>" +
                    "<td>" + SiswaCommon.escapeHtml(item.nilai_total ?? "-") + "</td>" +
                    '<td><a href="kuis-detail.html?id_kuis=' + encodeURIComponent(item.id_kuis) + '">Detail</a></td>' +
                    "</tr>"
                );
            }).join("");
        }
    }

    function bindControls() {
        if (tabsContainer) {
            const buttons = tabsContainer.querySelectorAll("button[data-kuis-tab]");
            buttons.forEach(function (btn) {
                btn.addEventListener("click", function () {
                    activeTab = btn.getAttribute("data-kuis-tab") || "semua";
                    buttons.forEach(function (b) {
                        b.classList.remove("btn-primary");
                        b.classList.add("btn-outline-secondary");
                    });
                    btn.classList.remove("btn-outline-secondary");
                    btn.classList.add("btn-primary");
                    renderCards();
                });
            });
        }
    }

    async function init() {
        bindControls();
        SiswaCommon.hideMessage("kuisListMessage");

        try {
            const [result] = await Promise.all([
                apiRequest(API.tersedia, { method: "GET" }),
                SiswaCommon.bindTahunAjaranAndMapelFilter({
                    taSelect: filterTahunEl,
                    mapelSelect: filterMapel,
                    syncUrl: true,
                    onFilterChange: function (state) {
                        currentFilterState = state;
                        if (allRows.length > 0) {
                            renderCards();
                        }
                    }
                })
            ]);
            allRows = result.data || [];
            renderCards();
        } catch (error) {
            if (cardsContainer) {
                cardsContainer.innerHTML = '<div class="lms-data-card p-4 text-danger small">Gagal memuat data kuis.</div>';
            }
            SiswaCommon.showMessage("kuisListMessage", error.message || "Gagal mengambil daftar kuis.", "error");
        }
    }

    init();
})();
