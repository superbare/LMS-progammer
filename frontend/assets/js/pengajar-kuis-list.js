/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-kuis-list.js
GUNA FILE   : Menampilkan daftar kuis milik pengajar, mengisi filter kelas,
              dan memperbarui kartu statistik kuis secara real-time.
              GET ../../backend/api/kuis/list.php
================================================================================
*/

(function () {
    "use strict";

    if (!PengajarCommon.initPage()) return;

    const API_LIST = "../../backend/api/kuis/list.php";
    const tbody = document.getElementById("kuisTableBody");
    const filterSelect = document.getElementById("filterKelasKuis");
    if (!tbody) return;

    function updateKuisStats(rows) {
        const list = Array.isArray(rows) ? rows : [];
        let terbit = 0;
        let draft = 0;
        let percobaan = 0;

        list.forEach(function (r) {
            if (r.status === "terbit") terbit++;
            if (r.status === "draft") draft++;
            percobaan += parseInt(r.jumlah_percobaan || 0, 10);
        });

        const setBadge = function (id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };
        setBadge("statKuisTotal", list.length);
        setBadge("statKuisTerbit", terbit);
        setBadge("statKuisDikerjakan", percobaan);
        setBadge("statKuisDraft", draft);
    }

    async function loadKuisList(idKelas) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">Memuat daftar kuis...</td></tr>';
        PengajarCommon.hideMessage("kuisListMessage");

        let url = API_LIST;
        if (idKelas) {
            url += "?id_kelas=" + encodeURIComponent(idKelas);
        }

        try {
            const result = await apiRequest(url, { method: "GET" });
            const rows = result.data || [];
            updateKuisStats(rows);

            if (rows.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada kuis pada filter kelas ini. Silakan buat kuis baru di atas.</td></tr>';
                return;
            }

            tbody.innerHTML = rows.map(function (item, index) {
                const status = item.status || "-";
                const isDraft = status === "draft";
                const statusBadge = isDraft
                    ? '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">Draft</span>'
                    : '<span class="badge bg-success-subtle text-success border border-success-subtle">Terbit</span>';

                let aksi =
                    '<div class="d-flex justify-content-center align-items-center flex-wrap gap-1">' +
                    '<a class="btn btn-sm btn-outline-primary fw-semibold" href="kuis-soal.html?id_kuis=' +
                    encodeURIComponent(item.id_kuis) + "&id_kelas=" + encodeURIComponent(item.id_kelas) +
                    '">Kelola Soal</a>';

                if (isDraft) {
                    aksi +=
                        '<button type="button" class="btn btn-sm btn-success fw-semibold btn-publish-kuis" data-id="' +
                        PengajarCommon.escapeHtml(item.id_kuis) +
                        '">Publish</button>';
                }

                aksi +=
                    '<button type="button" class="btn btn-sm btn-outline-danger fw-semibold btn-hapus-kuis" data-id="' +
                    PengajarCommon.escapeHtml(item.id_kuis) +
                    '">Hapus</button></div>';

                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    '<td class="fw-semibold">' + PengajarCommon.escapeHtml(item.judul) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.nama_kelas) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.durasi_menit) + " mnt</td>" +
                    "<td>" + statusBadge + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.jumlah_soal) + " butir</td>" +
                    '<td class="text-center">' + aksi + "</td>" +
                    "</tr>"
                );
            }).join("");
        } catch (error) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-danger">Gagal memuat daftar kuis.</td></tr>';
            PengajarCommon.showMessage(
                "kuisListMessage",
                error.message || "Gagal mengambil daftar kuis.",
                "error"
            );
        }
    }

    async function populateFilterSelect(forceRefresh, preferredKelasId) {
        const kelasList = await PengajarCommon.ensureKelasLoaded(Boolean(forceRefresh));
        if (!filterSelect) return;

        filterSelect.disabled = false;
        let html = '<option value="">Semua Kelas (' + kelasList.length + ')</option>';
        kelasList.forEach(function (item) {
            const selected = preferredKelasId && String(item.id_kelas) === String(preferredKelasId)
                ? " selected"
                : "";
            html +=
                '<option value="' + PengajarCommon.escapeHtml(item.id_kelas) + '"' + selected + ">" +
                PengajarCommon.escapeHtml(item.nama_kelas) +
                "</option>";
        });
        filterSelect.innerHTML = html;
    }

    async function initFilter() {
        const params = new URLSearchParams(window.location.search);
        const idKelasUrl = params.get("id_kelas") || "";

        await populateFilterSelect(false, idKelasUrl);

        if (filterSelect && !filterSelect.dataset.boundChange) {
            filterSelect.dataset.boundChange = "1";
            filterSelect.addEventListener("change", function () {
                loadKuisList(filterSelect.value || null);
            });
        }

        await loadKuisList(filterSelect && filterSelect.value ? filterSelect.value : null);
    }

    window.pengajarRefreshKuisList = async function () {
        const curFilter = filterSelect ? (filterSelect.value || "") : "";
        await populateFilterSelect(false, curFilter);
        await loadKuisList(curFilter || null);
    };

    window.addEventListener("pageshow", function (ev) {
        if (ev.persisted) {
            window.pengajarRefreshKuisList();
        }
    });

    initFilter();
})();
