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
    const API_SAVE_REKAP = "../../backend/api/pengajar/rekapan_save.php";
    const filterEl = document.getElementById("filterKelasReport");
    const tbody = document.getElementById("reportTableBody");
    const titleEl = document.getElementById("reportKelasTitle");

    let currentRowsMap = {};

    function parseValidScore(rawStr, label, inputEl) {
        if (inputEl && inputEl.validity && inputEl.validity.badInput) {
            return { ok: false, message: label + " wajib diisi berupa angka valid (0–100), bukan teks." };
        }
        const cleaned = String(rawStr === null || rawStr === undefined ? "" : rawStr).trim().replace(",", ".");
        if (cleaned === "" || !/^\d+(?:\.\d+)?$/.test(cleaned)) {
            return { ok: false, message: label + " wajib diisi berupa angka valid (0–100), bukan teks." };
        }
        const num = Number(cleaned);
        if (!Number.isFinite(num) || num < 0 || num > 100) {
            return { ok: false, message: label + " harus bernilai antara 0 sampai 100." };
        }
        return { ok: true, value: Math.round(num * 100) / 100 };
    }

    async function loadReport(idKelas) {
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">Memuat rekap capaian...</td></tr>';
        PengajarCommon.hideMessage("reportMessage");

        const url = API_REPORT + (idKelas ? ("?id_kelas=" + encodeURIComponent(idKelas)) : "");
        try {
            const res = await apiRequest(url, { method: "GET" });
            const data = res.data || {};
            const ring = data.ringkasan || {};
            const kelas = data.kelas || null;
            const rows = data.siswa || [];

            currentRowsMap = {};
            rows.forEach(function (s) {
                currentRowsMap[String(s.id_siswa)] = s;
            });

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
                tbody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-muted">Belum ada siswa terdaftar pada kelas ini.</td></tr>';
                return;
            }

            tbody.innerHTML = rows.map(function (s, idx) {
                const nilaiTxt = s.rata_nilai !== null && s.rata_nilai !== undefined ? String(s.rata_nilai) : "-";
                let badge = '<span class="badge bg-secondary-subtle text-secondary border">Belum Ada Nilai</span>';
                if (s.status_ketuntasan === "Tuntas") {
                    badge = '<span class="badge bg-success-subtle text-success border border-success-subtle">Tuntas</span>';
                } else if (s.status_ketuntasan === "Perlu Remedial") {
                    badge = '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Perlu Remedial</span>';
                }

                const catHtml = s.catatan
                    ? '<div class="text-muted mt-1" style="font-size:0.75rem;">Ket: ' + PengajarCommon.escapeHtml(s.catatan) + "</div>"
                    : "";

                return (
                    "<tr>" +
                    "<td>" + (idx + 1) + "</td>" +
                    "<td><code>" + PengajarCommon.escapeHtml(s.kode_siswa) + "</code></td>" +
                    '<td class="fw-semibold">' + PengajarCommon.escapeHtml(s.nama) + catHtml + "</td>" +
                    '<td class="text-center">' + s.tugas_dikumpul + " / " + s.tugas_total + "</td>" +
                    '<td class="text-center">' + s.kuis_selesai + " / " + s.kuis_total + "</td>" +
                    '<td class="text-center">' + s.kehadiran_persen + "%</td>" +
                    '<td class="text-center fw-bold">' + PengajarCommon.escapeHtml(nilaiTxt) + "</td>" +
                    '<td class="text-center">' + badge + "</td>" +
                    '<td class="text-center text-nowrap no-print"><button type="button" class="btn btn-outline-primary btn-sm btn-input-rekap" data-siswa="' + s.id_siswa + '">Input Rekap</button></td>' +
                    "</tr>"
                );
            }).join("");
        } catch (err) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center py-4 text-danger">Gagal memuat rekap capaian.</td></tr>';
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

        const modalEl = document.getElementById("modalInputRekap");
        const formEl = document.getElementById("formInputRekap");
        const alertEl = document.getElementById("rekapModalAlert");
        const idSiswaEl = document.getElementById("rekapIdSiswa");
        const namaLabelEl = document.getElementById("rekapNamaSiswaLabel");
        const inputTugas = document.getElementById("rekapNilaiTugas");
        const inputKuis = document.getElementById("rekapNilaiKuis");
        const inputKeaktifan = document.getElementById("rekapNilaiKeaktifan");
        const inputCatatan = document.getElementById("rekapCatatan");
        const previewEl = document.getElementById("rekapPreviewAkhir");
        const btnSimpan = document.getElementById("btnSimpanRekap");

        function updatePreview() {
            const t = parseValidScore(inputTugas.value, "Tugas", inputTugas);
            const k = parseValidScore(inputKuis.value, "Kuis", inputKuis);
            const a = parseValidScore(inputKeaktifan.value, "Keaktifan", inputKeaktifan);
            if (t.ok && k.ok && a.ok) {
                const akhir = Math.round(((t.value * 0.35) + (k.value * 0.45) + (a.value * 0.20)) * 100) / 100;
                previewEl.textContent = String(akhir);
            } else {
                previewEl.textContent = "-";
            }
        }

        [inputTugas, inputKuis, inputKeaktifan].forEach(function (inp) {
            if (!inp) return;
            // Tolak karakter huruf pada input nilai angka
            inp.addEventListener("keydown", function (e) {
                if (["e", "E", "+", "-"].includes(e.key)) {
                    e.preventDefault();
                }
            });
            inp.addEventListener("input", updatePreview);
        });

        tbody.addEventListener("click", function (ev) {
            const btn = ev.target && ev.target.closest(".btn-input-rekap");
            if (!btn || !modalEl) return;

            const idSiswa = String(btn.getAttribute("data-siswa") || "");
            const row = currentRowsMap[idSiswa];
            if (!row) return;

            if (alertEl) {
                alertEl.classList.add("d-none");
                alertEl.textContent = "";
            }
            idSiswaEl.value = idSiswa;
            if (namaLabelEl) namaLabelEl.textContent = row.nama + " (" + row.kode_siswa + ")";
            inputTugas.value = row.nilai_tugas !== null && row.nilai_tugas !== undefined ? String(row.nilai_tugas) : "80";
            inputKuis.value = row.nilai_kuis !== null && row.nilai_kuis !== undefined ? String(row.nilai_kuis) : (row.rata_nilai !== null && row.rata_nilai !== undefined ? String(row.rata_nilai) : "80");
            inputKeaktifan.value = row.nilai_keaktifan !== null && row.nilai_keaktifan !== undefined ? String(row.nilai_keaktifan) : "85";
            inputCatatan.value = row.catatan || "";
            updatePreview();

            if (typeof bootstrap !== "undefined" && bootstrap.Modal) {
                bootstrap.Modal.getOrCreateInstance(modalEl).show();
            }
        });

        if (formEl) {
            formEl.addEventListener("submit", async function (ev) {
                ev.preventDefault();
                if (alertEl) {
                    alertEl.classList.add("d-none");
                    alertEl.textContent = "";
                }

                const idKelas = Number(filterEl && filterEl.value ? filterEl.value : 0);
                const idSiswa = Number(idSiswaEl.value || 0);
                if (!idKelas || !idSiswa) {
                    if (alertEl) {
                        alertEl.textContent = "Kelas atau siswa tidak valid. Silakan muat ulang halaman.";
                        alertEl.classList.remove("d-none");
                    }
                    return;
                }

                const t = parseValidScore(inputTugas.value, "Nilai Tugas", inputTugas);
                const k = parseValidScore(inputKuis.value, "Nilai Kuis", inputKuis);
                const a = parseValidScore(inputKeaktifan.value, "Nilai Keaktifan", inputKeaktifan);
                const errCheck = [t, k, a].find(function (x) { return !x.ok; });
                if (errCheck) {
                    if (alertEl) {
                        alertEl.textContent = errCheck.message;
                        alertEl.classList.remove("d-none");
                    }
                    return;
                }

                const catatan = (inputCatatan.value || "").trim();
                if (catatan !== "" && !/[A-Za-z\u00C0-\u024F]/.test(catatan)) {
                    if (alertEl) {
                        alertEl.textContent = "Keterangan/catatan wajib berupa teks (tidak boleh hanya angka).";
                        alertEl.classList.remove("d-none");
                    }
                    return;
                }

                const origText = btnSimpan ? btnSimpan.textContent : "Simpan Nilai";
                if (btnSimpan) {
                    btnSimpan.disabled = true;
                    btnSimpan.textContent = "Menyimpan...";
                }

                try {
                    await apiRequest(API_SAVE_REKAP, {
                        method: "POST",
                        body: {
                            id_kelas: idKelas,
                            id_siswa: idSiswa,
                            nilai_tugas: t.value,
                            nilai_kuis: k.value,
                            nilai_keaktifan: a.value,
                            catatan: catatan
                        }
                    });
                    if (typeof bootstrap !== "undefined" && bootstrap.Modal) {
                        bootstrap.Modal.getOrCreateInstance(modalEl).hide();
                    }
                    PengajarCommon.showMessage("reportMessage", "Rekap nilai berhasil disimpan ke database.", "success");
                    await loadReport(String(idKelas));
                } catch (err) {
                    if (alertEl) {
                        alertEl.textContent = err.message || "Gagal menyimpan rekap nilai.";
                        alertEl.classList.remove("d-none");
                    }
                } finally {
                    if (btnSimpan) {
                        btnSimpan.disabled = false;
                        btnSimpan.textContent = origText;
                    }
                }
            });
        }
    }

    init();
})();
