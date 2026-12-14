/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-report.js
GUNA FILE   : Halaman Rekap Capaian Belajar Siswa (frontend/siswa/report.html).
              Endpoint:
                GET ../../backend/api/tahun_ajaran/list.php
                GET ../../backend/api/siswa/report.php?id_tahun_ajaran=&semester=
              Menampilkan data nyata (bukan dummy): rata-rata nilai, tugas,
              kehadiran, kuis, tabel ketuntasan KKM 75, & Perlu Ditindaklanjuti.
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        tahunAjaran: "../../backend/api/tahun_ajaran/list.php",
        report:      "../../backend/api/siswa/report.php"
    };

    const filterSelect = document.getElementById("filterSemesterReport");
    const mapelBody = document.getElementById("reportMapelBody");
    const tindakContainer = document.getElementById("reportTindakLanjut");

    if (!mapelBody) return;

    function getStatusStyle(variant) {
        if (variant === "excellent") return 'style="background:#dcfce7; color:#15803d;"';
        if (variant === "good") return 'style="background:#e0f2fe; color:#0369a1;"';
        if (variant === "remedial") return 'style="background:#fee2e2; color:#b91c1c;"';
        if (variant === "neutral") return 'style="background:#f1f5f9; color:#475569;"';
        return "";
    }

    function renderReport(data) {
        const ring = data.ringkasan || {};
        const setTxt = function (id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        setTxt("reportRataNilai", String(ring.rata_rata_nilai ?? 0));
        setTxt("reportTugasSelesai", (ring.tugas_selesai ?? 0) + " / " + (ring.tugas_total ?? 0));
        setTxt("reportKehadiran", (ring.kehadiran_persen ?? 0) + " %");
        setTxt("reportKuisSelesai", (ring.kuis_selesai ?? 0) + " / " + (ring.kuis_total ?? 0));

        const rows = data.capaian_mapel || [];
        if (rows.length === 0) {
            mapelBody.innerHTML = '<tr><td colspan="4" class="text-muted small py-3 text-center">Belum ada kelas terdaftar pada periode yang dipilih.</td></tr>';
        } else {
            mapelBody.innerHTML = rows.map(function (r) {
                const nilaiText = r.nilai !== null ? String(r.nilai) : "-";
                const styleAttr = getStatusStyle(r.variant);
                const metaSmall = r.nama_tahun_ajaran
                    ? ('<div class="text-muted fw-normal" style="font-size: 0.74rem;">TA ' + SiswaCommon.escapeHtml(r.nama_tahun_ajaran) +
                       (r.semester ? (" • " + SiswaCommon.escapeHtml(r.semester)) : "") + "</div>")
                    : "";
                const detailParts = [];
                if (r.nilai_tugas !== null && r.nilai_tugas !== undefined) detailParts.push("Tugas: " + r.nilai_tugas);
                if (r.nilai_kuis !== null && r.nilai_kuis !== undefined) detailParts.push("Kuis: " + r.nilai_kuis);
                if (r.nilai_keaktifan !== null && r.nilai_keaktifan !== undefined) detailParts.push("Keaktifan: " + r.nilai_keaktifan);
                const rincianHtml = detailParts.length > 0
                    ? ('<div class="text-muted fw-normal" style="font-size: 0.73rem;">' + SiswaCommon.escapeHtml(detailParts.join(" • ")) + "</div>")
                    : "";
                const catatanHtml = r.catatan
                    ? ('<div class="text-primary fw-normal mt-1" style="font-size: 0.74rem;">Catatan: ' + SiswaCommon.escapeHtml(r.catatan) + "</div>")
                    : "";

                return (
                    "<tr>" +
                    '<td class="fw-semibold text-dark">' + SiswaCommon.escapeHtml(r.nama_kelas) + metaSmall + rincianHtml + catatanHtml + "</td>" +
                    '<td class="text-center text-muted small">' + Number(r.kkm || 75) + "</td>" +
                    '<td class="text-center fw-bold">' + SiswaCommon.escapeHtml(nilaiText) + "</td>" +
                    '<td class="text-end"><span class="badge-target" ' + styleAttr + ">" +
                    SiswaCommon.escapeHtml(r.status_ketuntasan) + "</span></td>" +
                    "</tr>"
                );
            }).join("");
        }

        if (tindakContainer) {
            const items = data.tindak_lanjut || [];
            if (items.length === 0) {
                tindakContainer.innerHTML =
                    '<div class="p-3 rounded border bg-light text-success small fw-semibold">' +
                    "Semua tugas dan kuis yang tersedia telah diselesaikan." +
                    "</div>";
            } else {
                tindakContainer.innerHTML = items.map(function (it) {
                    const dl = it.batas_waktu ? SiswaCommon.formatWaktuPendek(it.batas_waktu) : "Terbuka";
                    const badgeClass = it.jenis === "kuis"
                        ? "bg-danger-subtle text-danger border-danger-subtle"
                        : "bg-warning-subtle text-warning-emphasis border-warning-subtle";

                    return (
                        '<a href="' + it.url + '" class="p-3 rounded border mb-2 bg-light d-flex justify-content-between align-items-center text-decoration-none">' +
                        '<div>' +
                        '<h4 class="h6 fw-bold text-dark mb-1" style="font-size: 0.92rem;">' + SiswaCommon.escapeHtml(it.judul) + "</h4>" +
                        '<p class="text-secondary small mb-0" style="font-size: 0.8rem;">' +
                        SiswaCommon.escapeHtml(it.nama_kelas) + " &bull; " + SiswaCommon.escapeHtml(it.status) +
                        "</p>" +
                        "</div>" +
                        '<span class="badge border small fw-bold ' + badgeClass + '">' + SiswaCommon.escapeHtml(dl) + "</span>" +
                        "</a>"
                    );
                }).join("");
            }
        }
    }

    async function loadReport() {
        SiswaCommon.hideMessage("reportMessage");
        mapelBody.innerHTML = '<tr><td colspan="4" class="text-muted small py-3">Memuat data capaian...</td></tr>';

        let url = API.report;
        if (filterSelect && filterSelect.value) {
            const parts = filterSelect.value.split(":");
            const taVal = parts[0] || "";
            const semVal = parts[1] || "";
            const q = [];
            if (taVal) q.push("id_tahun_ajaran=" + encodeURIComponent(taVal));
            if (semVal) q.push("semester=" + encodeURIComponent(semVal));
            if (q.length) url += "?" + q.join("&");
        }

        try {
            const res = await apiRequest(url, { method: "GET" });
            renderReport(res.data || {});
        } catch (err) {
            mapelBody.innerHTML = '<tr><td colspan="4" class="text-danger small py-3">Gagal memuat rekap capaian.</td></tr>';
            SiswaCommon.showMessage("reportMessage", err.message || "Gagal mengambil laporan belajar.", "error");
        }
    }

    async function init() {
        if (filterSelect) {
            try {
                const taRes = await apiRequest(API.tahunAjaran, { method: "GET" });
                const list = taRes.data || [];
                const activeTa = list.find(function (t) { return t.status === "aktif"; }) || list[0];

                let html = "";
                list.forEach(function (t) {
                    const isActive = activeTa && Number(t.id_tahun_ajaran) === Number(activeTa.id_tahun_ajaran);
                    const suffix = t.status === "aktif" ? " (Aktif)" : "";
                    html +=
                        '<option value="' + t.id_tahun_ajaran + ':"' + (isActive ? " selected" : "") + ">" +
                        "TA " + SiswaCommon.escapeHtml(t.nama_tahun_ajaran + suffix) + " - Semua Semester</option>" +
                        '<option value="' + t.id_tahun_ajaran + ':ganjil">' +
                        "TA " + SiswaCommon.escapeHtml(t.nama_tahun_ajaran) + " - Semester Ganjil</option>" +
                        '<option value="' + t.id_tahun_ajaran + ':genap">' +
                        "TA " + SiswaCommon.escapeHtml(t.nama_tahun_ajaran) + " - Semester Genap</option>";
                });
                html += '<option value="all:">Semua Tahun Ajaran</option>';
                filterSelect.innerHTML = html;

                filterSelect.addEventListener("change", loadReport);
            } catch (e) {
                filterSelect.innerHTML = '<option value="all:">Semua Tahun Ajaran</option>';
            }
        }

        loadReport();
    }

    init();
})();
