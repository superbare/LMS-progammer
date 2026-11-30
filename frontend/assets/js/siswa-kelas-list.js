/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-kelas-list.js
GUNA FILE   : Menampilkan daftar kelas siswa di frontend/siswa/kelas.html.
              Endpoint: GET ../../backend/api/siswa/kelas/list.php
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API_KELAS = "../../backend/api/siswa/kelas/list.php";
    const cardsContainer = document.getElementById("kelasCardsContainer");
    const tbody = document.getElementById("kelasTableBody");
    if (!cardsContainer && !tbody) return;

    async function loadKelasList() {
        if (tbody) tbody.innerHTML = '<tr><td colspan="3">Memuat data...</td></tr>';
        SiswaCommon.hideMessage("kelasMessage");

        try {
            const result = await apiRequest(API_KELAS, { method: "GET" });
            const rows = result.data || [];

            if (cardsContainer) {
                if (rows.length === 0) {
                    cardsContainer.innerHTML = '<div class="col-12 text-muted small">Anda belum terdaftar di kelas manapun.</div>';
                } else {
                    cardsContainer.innerHTML = rows.map(function (item) {
                        const taText = item.nama_tahun_ajaran ? ("TA " + item.nama_tahun_ajaran) : "Aktif";
                        const semText = item.semester ? (" • " + item.semester.charAt(0).toUpperCase() + item.semester.slice(1)) : "";
                        const pct = Number(item.progress_persen || 0);

                        return (
                            '<div class="col-md-6 col-lg-4">' +
                            '<div class="lms-data-card p-4 h-100 d-flex flex-column justify-content-between">' +
                            '<div>' +
                            '<div class="d-flex justify-content-between align-items-center mb-2">' +
                            '<span class="badge bg-primary-subtle text-primary border border-primary-subtle fw-semibold">' + SiswaCommon.escapeHtml(taText) + "</span>" +
                            '<span class="text-muted small">' + SiswaCommon.escapeHtml(item.semester || "-") + "</span>" +
                            "</div>" +
                            '<h3 class="h6 fw-bold text-dark mb-2">' + SiswaCommon.escapeHtml(item.nama_kelas) + "</h3>" +
                            '<p class="text-muted small mb-3">Progres materi: ' + pct + "% (" + Number(item.materi_selesai || 0) + "/" + Number(item.total_materi || 0) + ")</p>" +
                            "</div>" +
                            '<a href="materi.html?id_kelas=' + encodeURIComponent(item.id_kelas) + '" class="btn btn-primary fw-bold w-100 py-2" style="border-radius: 8px;">' +
                            "Buka Materi Kelas &rarr;" +
                            "</a>" +
                            "</div>" +
                            "</div>"
                        );
                    }).join("");
                }
            }

            if (tbody) {
                if (rows.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="3">Anda belum terdaftar di kelas manapun.</td></tr>';
                } else {
                    tbody.innerHTML = rows.map(function (item, index) {
                        return (
                            "<tr>" +
                            "<td>" + (index + 1) + "</td>" +
                            "<td>" + SiswaCommon.escapeHtml(item.nama_kelas) + "</td>" +
                            '<td><a href="materi.html?id_kelas=' + encodeURIComponent(item.id_kelas) + '">Buka Kelas</a></td>' +
                            "</tr>"
                        );
                    }).join("");
                }
            }
        } catch (error) {
            if (cardsContainer) cardsContainer.innerHTML = '<div class="col-12 text-danger small">Gagal memuat data kelas.</div>';
            if (tbody) tbody.innerHTML = '<tr><td colspan="3">Gagal memuat data.</td></tr>';
            SiswaCommon.showMessage("kelasMessage", error.message || "Gagal mengambil daftar kelas.", "error");
        }
    }

    loadKelasList();
})();
