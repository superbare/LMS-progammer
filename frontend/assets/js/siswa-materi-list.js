/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-materi-list.js
GUNA FILE   : Halaman Materi Pembelajaran (frontend/siswa/materi.html).
              - Memuat daftar kelas siswa ke #filterKelasMateri
              - Memperbarui banner biru (#materiBannerTitle & #materiBannerSubtitle)
                saat mata pelajaran dipilih
              - Memuat kartu materi nyata dari GET ../../backend/api/siswa/materi/list.php
              - Mendukung tab filter tipe materi (Semua, Video, Teks, File)
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        materiList: "../../backend/api/siswa/materi/list.php",
        kelasList:  "../../backend/api/siswa/kelas/list.php"
    };

    const cardsContainer = document.getElementById("materiCardsContainer");
    const tbody = document.getElementById("materiTableBody");
    const filterTahunEl = document.getElementById("filterTahunAjaranMateri");
    const filterSelect = document.getElementById("filterKelasMateri");
    const bannerTitleEl = document.getElementById("materiBannerTitle");
    const bannerSubEl = document.getElementById("materiBannerSubtitle");
    const tabsContainer = document.getElementById("materiTypeTabs");

    if (!cardsContainer && !tbody) return;

    let kelasCache = [];
    let currentRows = [];
    let activeTypeFilter = "semua";
    let currentFilterState = { idKelas: "", namaTahunAjaran: "", allowedKelasIds: null };

    function normalizeTipeBucket(tipe) {
        const t = String(tipe || "").toLowerCase();
        if (t === "video") return "video";
        if (t === "file" || t === "dokumen" || t === "pdf") return "file";
        return "teks";
    }

    function getIconMeta(bucket) {
        if (bucket === "video") {
            return { wrapClass: "lms-action-icon-video", icon: "../assets/images/figma/icon-video.png", label: "Video" };
        }
        if (bucket === "file") {
            return { wrapClass: "lms-action-icon-file", icon: "../assets/images/figma/icon-file.png", label: "Dokumen / File" };
        }
        return { wrapClass: "lms-action-icon-text", icon: "../assets/images/figma/icon-text.png", label: "Teks / Referensi" };
    }

    function updateBanner(state) {
        if (!bannerTitleEl && !bannerSubEl) return;
        const idKelas = state && state.idKelas ? state.idKelas : "";

        if (!idKelas) {
            if (bannerTitleEl) bannerTitleEl.textContent = "Semua Mata Pelajaran";
            if (bannerSubEl) {
                bannerSubEl.textContent = state && state.namaTahunAjaran
                    ? ("Tahun Ajaran " + state.namaTahunAjaran + " • Seluruh mata pelajaran yang diikuti")
                    : "Menampilkan materi dari seluruh tahun ajaran yang diikuti";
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

    function renderCards() {
        const filtered = currentRows.filter(function (item) {
            if (activeTypeFilter === "semua") return true;
            return normalizeTipeBucket(item.tipe) === activeTypeFilter;
        });

        if (cardsContainer) {
            if (filtered.length === 0) {
                cardsContainer.innerHTML =
                    '<div class="p-4 text-center text-muted small border rounded bg-light">' +
                    "Belum ada materi pembelajaran untuk kategori / mata pelajaran ini." +
                    "</div>";
            } else {
                cardsContainer.innerHTML = filtered.map(function (item, idx) {
                    const bucket = normalizeTipeBucket(item.tipe);
                    const iconMeta = getIconMeta(bucket);
                    const pertLabel = item.pertemuan ? ("Pertemuan " + item.pertemuan) : ("Materi #" + (idx + 1));
                    const statusBadge = item.sudah_dipelajari
                        ? '<span class="badge bg-success-subtle text-success" style="font-size: 0.72rem;">Sudah Dipelajari</span>'
                        : '<span class="badge bg-light text-secondary border" style="font-size: 0.72rem;">Belum Dibuka</span>';
                    const detailHref = "materi-detail.html?id_materi=" + encodeURIComponent(item.id_materi) +
                        "&id_kelas=" + encodeURIComponent(item.id_kelas);

                    return (
                        '<a href="' + detailHref + '" class="lms-action-list-card" data-materi-type="' + bucket + '">' +
                        '<div class="lms-action-left">' +
                        '<div class="lms-action-icon-wrap ' + iconMeta.wrapClass + '">' +
                        '<img src="' + iconMeta.icon + '" alt="' + iconMeta.label + '" width="28" height="28" class="object-fit-contain">' +
                        "</div>" +
                        '<div class="lms-action-info">' +
                        '<div class="d-flex flex-wrap align-items-center gap-2 mb-1">' +
                        '<span class="badge bg-primary-subtle text-primary border border-primary-subtle" style="font-size: 0.72rem;">' + SiswaCommon.escapeHtml(pertLabel) + "</span>" +
                        statusBadge +
                        "</div>" +
                        '<h4 class="lms-action-title">' + SiswaCommon.escapeHtml(item.judul) + "</h4>" +
                        '<p class="lms-action-subtitle">' + SiswaCommon.escapeHtml(iconMeta.label) + " &bull; " + SiswaCommon.escapeHtml(item.nama_kelas || "-") + "</p>" +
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
                tbody.innerHTML = '<tr><td colspan="6">Belum ada materi.</td></tr>';
            } else {
                tbody.innerHTML = filtered.map(function (item, index) {
                    const resText = item.link ? item.link : (item.file || "-");
                    return (
                        "<tr>" +
                        "<td>" + (index + 1) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.judul) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.nama_kelas) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.tipe) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(resText) + "</td>" +
                        "<td>" + SiswaCommon.escapeHtml(item.waktu_upload) + "</td>" +
                        "</tr>"
                    );
                }).join("");
            }
        }
    }

    const searchInput = document.getElementById("searchMateriSiswa");
    const searchBtn = document.getElementById("btnCariMateriSiswa");
    let currentSearchKeyword = "";

    async function loadMateriList(state) {
        currentFilterState = state || currentFilterState;
        const idKelas = currentFilterState.idKelas || "";
        const allowed = currentFilterState.allowedKelasIds;

        if (cardsContainer) {
            cardsContainer.innerHTML = '<p class="text-muted small mb-0">Memuat daftar materi...</p>';
        }
        SiswaCommon.hideMessage("materiMessage");
        updateBanner(currentFilterState);

        const qs = [];
        if (idKelas) qs.push("id_kelas=" + encodeURIComponent(idKelas));
        if (currentSearchKeyword) qs.push("q=" + encodeURIComponent(currentSearchKeyword));
        const url = API.materiList + (qs.length ? ("?" + qs.join("&")) : "");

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
            SiswaCommon.showMessage("materiMessage", error.message || "Gagal mengambil daftar materi.", "error");
        }
    }

    function bindTypeTabs() {
        if (!tabsContainer) return;
        const buttons = tabsContainer.querySelectorAll("button[data-filter-type]");
        buttons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                activeTypeFilter = btn.getAttribute("data-filter-type") || "semua";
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

    async function init() {
        bindTypeTabs();

        if (searchInput && typeof HybridSearch !== "undefined") {
            HybridSearch.attach({
                inputEl: searchInput,
                datalistId: "suggestMateriSiswa",
                buttonEl: searchBtn,
                type: "materi",
                onSearch: function (keyword) {
                    currentSearchKeyword = keyword || "";
                    loadMateriList(currentFilterState);
                }
            });
        }

        await SiswaCommon.bindTahunAjaranAndMapelFilter({
            taSelect: filterTahunEl,
            mapelSelect: filterSelect,
            syncUrl: true,
            onFilterChange: function (state) {
                kelasCache = state.kelasCache || [];
                loadMateriList(state);
            }
        });
    }

    init();
})();
