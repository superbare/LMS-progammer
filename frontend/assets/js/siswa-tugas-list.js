/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-tugas-list.js
GUNA FILE   : Halaman Daftar Tugas Siswa (frontend/siswa/tugas.html).
              - Memuat kelas ke #filterKelasTugas
              - Memperbarui banner biru (#tugasBannerTitle & #tugasBannerSubtitle)
              - Memuat daftar tugas nyata dari GET ../../backend/api/siswa/tugas/list.php
              - Filter berdasarkan kelas dan status (Semua / Belum Selesai / Terkumpul)
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        tugasList: "../../backend/api/siswa/tugas/list.php",
        kelasList: "../../backend/api/siswa/kelas/list.php"
    };

    const cardsContainer = document.getElementById("tugasCardsContainer");
    const tbody = document.getElementById("tugasTableBody");
    const filterTahunEl = document.getElementById("filterTahunAjaranTugas");
    const filterSelect = document.getElementById("filterKelasTugas");
    const bannerTitleEl = document.getElementById("tugasBannerTitle");
    const bannerSubEl = document.getElementById("tugasBannerSubtitle");
    const tabsContainer = document.getElementById("tugasStatusTabs");

    if (!cardsContainer && !tbody) return;

    let kelasCache = [];
    let currentRows = [];
    let activeStatusFilter = "semua";
    let currentFilterState = { idKelas: "", namaTahunAjaran: "", allowedKelasIds: null };

    function updateBanner(state) {
        if (!bannerTitleEl && !bannerSubEl) return;
        const idKelas = state && state.idKelas ? state.idKelas : "";
        if (!idKelas) {
            if (bannerTitleEl) bannerTitleEl.textContent = "Semua Mata Pelajaran";
            if (bannerSubEl) {
                bannerSubEl.textContent = state && state.namaTahunAjaran
                    ? ("Tahun Ajaran " + state.namaTahunAjaran + " • Seluruh tugas pada periode ini")
                    : "Menampilkan seluruh tugas dari kelas yang Anda ikuti";
            }
            return;
        }
        const found = kelasCache.find(function (k) { return String(k.id_kelas) === String(idKelas); });
        if (found) {
            if (bannerTitleEl) bannerTitleEl.textContent = found.nama_kelas;
            if (bannerSubEl) {
                const taText = found.nama_tahun_ajaran ? ("Tahun Ajaran " + found.nama_tahun_ajaran) : "Tahun Ajaran Aktif";
                const semText = found.semester ? (" • Semester " + found.semester.charAt(0).toUpperCase() + found.semester.slice(1)) : "";
                bannerSubEl.textContent = taText + semText;
            }
        }
    }

    function getStatusBadgeHtml(item) {
        if (item.sudah_mengumpulkan) {
            return '<span class="badge bg-success-subtle text-success" style="font-size: 0.72rem;">Terkumpul</span>';
        }
        const dlMs = item.deadline ? new Date(String(item.deadline).replace(" ", "T")).getTime() : 0;
        const diffHours = dlMs ? (dlMs - Date.now()) / 3600000 : 999;

        if (item.status_tugas !== "terbuka" || (dlMs && diffHours < 0)) {
            return '<span class="badge bg-secondary-subtle text-secondary" style="font-size: 0.72rem;">Ditutup / Lewat</span>';
        }
        if (diffHours <= 48) {
            return '<span class="badge bg-danger-subtle text-danger" style="font-size: 0.72rem;">Deadline Dekat</span>';
        }
        return '<span class="badge bg-warning-subtle text-warning-emphasis" style="font-size: 0.72rem;">Masih Dibuka</span>';
    }

    function renderCards() {
        const filtered = currentRows.filter(function (item) {
            if (activeStatusFilter === "semua") return true;
            if (activeStatusFilter === "terkumpul") return Boolean(item.sudah_mengumpulkan);
            if (activeStatusFilter === "belum") return !item.sudah_mengumpulkan;
            return true;
        });

        if (cardsContainer) {
            if (filtered.length === 0) {
                cardsContainer.innerHTML =
                    '<div class="p-4 text-center text-muted small border rounded bg-light">' +
                    "Belum ada tugas untuk filter ini." +
                    "</div>";
            } else {
                cardsContainer.innerHTML = filtered.map(function (item) {
                    const statusKey = item.sudah_mengumpulkan ? "terkumpul" : "belum";
                    const statusLabel = item.sudah_mengumpulkan ? "Sudah Dikumpulkan" : "Belum Dikumpulkan";
                    const deadlineStr = SiswaCommon.formatWaktuPendek(item.deadline);
                    const href = "tugas-detail.html?id_tugas=" + encodeURIComponent(item.id_tugas) +
                        "&id_kelas=" + encodeURIComponent(item.id_kelas);

                    return (
                        '<a href="' + href + '" class="lms-action-list-card" data-tugas-status="' + statusKey + '">' +
                        '<div class="lms-action-left">' +
                        '<div class="lms-action-icon-wrap lms-action-icon-file">' +
                        '<img src="../assets/images/figma/icon-file.png" alt="Tugas" width="26" height="26" class="object-fit-contain">' +
                        "</div>" +
                        '<div class="lms-action-info">' +
                        '<div class="d-flex flex-wrap align-items-center gap-2 mb-1">' +
                        '<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.72rem;">' +
                        SiswaCommon.escapeHtml(item.nama_kelas || "-") +
                        "</span>" +
                        getStatusBadgeHtml(item) +
                        "</div>" +
                        '<h4 class="lms-action-title">' + SiswaCommon.escapeHtml(item.judul) + "</h4>" +
                        '<p class="lms-action-subtitle">Deadline: ' + SiswaCommon.escapeHtml(deadlineStr) + " &bull; " + statusLabel + "</p>" +
                        "</div>" +
                        "</div>" +
                        '<div class="lms-action-chevron">' +
                        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
                        '<polyline points="9 18 15 12 9 6"/>' +
                        "</svg>" +
                        "</div>" +
                        "</a>"
                    );
                }).join("");
            }
        }

        if (tbody) {
            if (filtered.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7">Belum ada tugas.</td></tr>';
            } else {
                tbody.innerHTML = filtered.map(function (item, index) {
                    const statusKumpul = item.sudah_mengumpulkan ? "Sudah dikumpulkan" : "Belum";
                    return (
                        "<tr>" +
                        "<td>" + (index + 1) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.judul) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.nama_kelas) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.deadline) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.status_tugas) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(statusKumpul) + "</td>" +
                        '<td><a href="tugas-detail.html?id_tugas=' + encodeURIComponent(item.id_tugas) + '">Detail</a></td>' +
                        "</tr>"
                    );
                }).join("");
            }
        }
    }

    async function loadTugasList(state) {
        currentFilterState = state || currentFilterState;
        const idKelas = currentFilterState.idKelas || "";
        const allowed = currentFilterState.allowedKelasIds;

        if (cardsContainer) {
            cardsContainer.innerHTML = '<p class="text-muted small mb-0">Memuat daftar tugas...</p>';
        }
        SiswaCommon.hideMessage("tugasListMessage");
        updateBanner(currentFilterState);

        let url = API.tugasList;
        if (idKelas) {
            url += "?id_kelas=" + encodeURIComponent(idKelas);
        }

        try {
            const result = await apiRequest(url, { method: "GET" });
            const rows = result.data || [];
            currentRows = (!idKelas && allowed)
                ? rows.filter(function (r) { return allowed.has(String(r.id_kelas)); })
                : rows;
            renderCards();
        } catch (error) {
            currentRows = [];
            renderCards();
            SiswaCommon.showMessage("tugasListMessage", error.message || "Gagal mengambil daftar tugas.", "error");
        }
    }

    function bindStatusTabs() {
        if (!tabsContainer) return;
        const buttons = tabsContainer.querySelectorAll("button[data-filter-status]");
        buttons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                activeStatusFilter = btn.getAttribute("data-filter-status") || "semua";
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

    async function initFilter() {
        bindStatusTabs();

        await SiswaCommon.bindTahunAjaranAndMapelFilter({
            taSelect: filterTahunEl,
            mapelSelect: filterSelect,
            syncUrl: true,
            onFilterChange: function (state) {
                kelasCache = state.kelasCache || [];
                loadTugasList(state);
            }
        });
    }

    window.siswaRefreshTugasList = function () {
        loadTugasList(currentFilterState);
    };

    initFilter();
})();
