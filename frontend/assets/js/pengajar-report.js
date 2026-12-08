/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-report.js
GUNA FILE   : Logika halaman Rekap Capaian Nilai & Kehadiran Siswa Pengajar.
================================================================================
*/

(function () {
    "use strict";

    if (!PengajarCommon.initPage()) return;

    const API_REPORT = "../../backend/api/pengajar/report.php";
    const filterEl = document.getElementById("filterKelasReport");
    const tbody = document.getElementById("reportTableBody");
    const titleEl = document.getElementById("reportKelasTitle");

    async function loadReport(idKelas) {
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">Memuat rekap capaian...</td></tr>';
        PengajarCommon.hideMessage("reportMessage");

        const url = API_REPORT + (idKelas ? ("?id_kelas=" + encodeURIComponent(idKelas)) : "");
        try {
            const res = await apiRequest(url, { method: "GET" });
            const data = res.data || {};
            const ring = data.ringkasan || {};
            const kelas = data.kelas || null;
            const rows = data.siswa || [];

            const setTxt = function (id, val) {
                const el = document.getElementById(id);
                if (el) el.textContent = String(val);
            };
            setTxt("statRepSiswa", ring.jumlah_siswa || 0);
            setTxt("statRepRata", ring.rata_rata_kelas || 0);
            setTxt("statRepTuntas", ring.tuntas || 0);
            setTxt("statRepRemedial", ring.belum_tuntas || 0);

            if (titleEl && kelas) {
                titleEl.textContent = "Capaian Siswa — " + kelas.nama_kelas;
            }

            if (rows.length === 0) {
                tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">Belum ada siswa terdaftar pada kelas ini.</td></tr>';
                return;
            }

            tbody.innerHTML = rows.map(function (s, idx) {
                const nilaiTxt = s.rata_nilai !== null ? String(s.rata_nilai) : "-";
                let badge = '<span class="badge bg-secondary-subtle text-secondary border">Belum Ada Nilai</span>';
                if (s.status_ketuntasan === "Tuntas") {
                    badge = '<span class="badge bg-success-subtle text-success border border-success-subtle">Tuntas</span>';
                } else if (s.status_ketuntasan === "Perlu Remedial") {
                    badge = '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Perlu Remedial</span>';
                }

                return (
                    "<tr>" +
                    "<td>" + (idx + 1) + "</td>" +
                    "<td><code>" + PengajarCommon.escapeHtml(s.kode_siswa) + "</code></td>" +
                    '<td class="fw-semibold">' + PengajarCommon.escapeHtml(s.nama) + "</td>" +
                    '<td class="text-center">' + s.tugas_dikumpul + " / " + s.tugas_total + "</td>" +
                    '<td class="text-center">' + s.kuis_selesai + " / " + s.kuis_total + "</td>" +
                    '<td class="text-center">' + s.kehadiran_persen + "%</td>" +
                    '<td class="text-center fw-bold">' + PengajarCommon.escapeHtml(nilaiTxt) + "</td>" +
                    '<td class="text-center">' + badge + "</td>" +
                    "</tr>"
                );
            }).join("");
        } catch (err) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-danger">Gagal memuat rekap capaian.</td></tr>';
            PengajarCommon.showMessage("reportMessage", err.message || "Gagal mengambil rekap capaian.", "error");
        }
    }

    async function init() {
        const kelasList = await PengajarCommon.ensureKelasLoaded();
        if (filterEl) {
            if (kelasList.length === 0) {
                filterEl.innerHTML = '<option value="">Belum ada kelas</option>';
            } else {
                filterEl.innerHTML = kelasList.map(function (k) {
                    return '<option value="' + PengajarCommon.escapeHtml(k.id_kelas) + '">' +
                        PengajarCommon.escapeHtml(k.nama_kelas) + "</option>";
                }).join("");
                filterEl.addEventListener("change", function () {
                    loadReport(filterEl.value);
                });
            }
        }
        await loadReport(filterEl && filterEl.value ? filterEl.value : "");
    }

    init();
})();
