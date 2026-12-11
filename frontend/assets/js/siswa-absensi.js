/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-absensi.js
GUNA FILE   : Halaman Absensi Presensi Siswa (frontend/siswa/absensi.html) serta
              kompatibilitas form lama (#hadirForm).
              Endpoint:
                GET  ../../backend/api/siswa/kelas/list.php
                GET  ../../backend/api/siswa/absensi/list.php
                POST ../../backend/api/kehadiran/hadir.php
================================================================================
*/

(function () {
    "use strict";

    if (!SiswaCommon.initPage()) return;

    const API = {
        kelasList:   "../../backend/api/siswa/kelas/list.php",
        absensiList: "../../backend/api/siswa/absensi/list.php",
        hadir:       "../../backend/api/kehadiran/hadir.php"
    };

    const filterTahunEl = document.getElementById("filterTahunAjaranAbsensi");
    const filterSelect = document.getElementById("filterMapelAbsensi");
    const tbody = document.getElementById("absensiSiswaBody");
    const classTitleEl = document.getElementById("absensiClassTitle");
    const rateTextEl = document.getElementById("absensiRateText");

    const izinModalEl = document.getElementById("modalIzinAbsensi");
    const izinIdInput = document.getElementById("izinIdAbsensi");
    const izinJenisSelect = document.getElementById("izinJenis");
    const izinCatatanInput = document.getElementById("izinCatatan");
    const btnKirimIzin = document.getElementById("btnKirimIzin");

    let kelasCache = [];
    let currentFilterState = { idKelas: "", namaTahunAjaran: "", allowedKelasIds: null };

    function updateCounters(rows) {
        let cHadir = 0;
        let cIzin = 0;
        let cSakit = 0;
        let cAlpa = 0;
        let total = 0;

        rows.forEach(function (r) {
            if (!r.status_kehadiran) {
                if (r.status === "tertutup") {
                    total++;
                    cAlpa++;
                }
                return;
            }
            total++;
            if (r.status_kehadiran === "hadir") {
                cHadir++;
            } else if (r.status_kehadiran === "sakit") {
                cSakit++;
            } else if (r.status_kehadiran === "izin") {
                const cat = String(r.catatan_siswa || r.catatan_pengajar || "").toLowerCase();
                if (cat.indexOf("[sakit]") !== -1 || cat.indexOf("sakit") === 0) {
                    cSakit++;
                } else {
                    cIzin++;
                }
            } else if (r.status_kehadiran === "alpa") {
                cAlpa++;
            }
        });

        const setTxt = function (id, v) {
            const el = document.getElementById(id);
            if (el) el.textContent = String(v);
        };
        setTxt("countHadir", cHadir);
        setTxt("countIzin", cIzin);
        setTxt("countSakit", cSakit);
        setTxt("countAlpa", cAlpa);

        if (rateTextEl) {
            const pct = total > 0 ? Math.round((cHadir / total) * 100) : 0;
            rateTextEl.textContent = cHadir + "/" + total + " (" + pct + "%)";
        }

        // Poin/persentase kehadiran per masing-masing mata pelajaran
        const perMapel = {};
        rows.forEach(function (r) {
            const kName = r.nama_kelas || "Lainnya";
            if (!perMapel[kName]) perMapel[kName] = { hadir: 0, total: 0 };
            perMapel[kName].total += 1;
            if (r.status_kehadiran === "hadir") perMapel[kName].hadir += 1;
        });
        let perMapelBox = document.getElementById("perMapelAttendanceSummary");
        if (!perMapelBox && tbody && tbody.closest(".card, .lms-card")) {
            perMapelBox = document.createElement("div");
            perMapelBox.id = "perMapelAttendanceSummary";
            perMapelBox.className = "d-flex flex-wrap gap-2 px-3 py-2 border-bottom bg-light small";
            tbody.closest("table").parentElement.prepend(perMapelBox);
        }
        if (perMapelBox) {
            const entries = Object.keys(perMapel);
            perMapelBox.innerHTML = entries.length
                ? '<span class="fw-semibold text-muted me-1">Kehadiran per Mapel:</span>' + entries.map(function (k) {
                    const st = perMapel[k];
                    const p = st.total > 0 ? Math.round((st.hadir / st.total) * 100) : 0;
                    return '<span class="badge bg-white text-dark border">' + SiswaCommon.escapeHtml(k) + ': <strong>' + st.hadir + '/' + st.total + ' (' + p + '%)</strong></span>';
                }).join("")
                : "";
        }
    }

    function formatStatusBadge(item) {
        if (!item.status_kehadiran) {
            if (item.status === "terbuka") {
                if (item.belum_dimulai) return '<span class="badge bg-info-subtle text-info">Terjadwal</span>';
                return '<span class="badge bg-primary-subtle text-primary">Dibuka</span>';
            }
            return '<span class="badge-sakit">Tidak Mengisi / Alpa</span>';
        }
        if (item.status_kehadiran === "hadir") return '<span class="badge-hadir">Hadir</span>';
        if (item.status_kehadiran === "sakit") return '<span class="badge-izin">Sakit</span>';
        if (item.status_kehadiran === "izin") {
            const cat = String(item.catatan_siswa || item.catatan_pengajar || "").toLowerCase();
            if (cat.indexOf("[sakit]") !== -1 || cat.indexOf("sakit") === 0) {
                return '<span class="badge-izin">Sakit</span>';
            }
            return '<span class="badge-izin">Izin</span>';
        }
        return '<span class="badge-sakit">Alpa</span>';
    }

    function formatWaktuOrAction(item) {
        if (item.status_kehadiran) {
            return SiswaCommon.escapeHtml(item.waktu_absen ? SiswaCommon.formatWaktuPendek(item.waktu_absen) : "-");
        }
        if (item.mode === "manual") {
            return '<span class="text-muted small">Dicatat pengajar</span>';
        }
        if (item.status !== "terbuka") {
            return '<span class="text-muted small">Sesi ditutup</span>';
        }
        if (item.belum_dimulai) {
            return '<span class="text-muted small">Buka: ' + SiswaCommon.escapeHtml(SiswaCommon.formatWaktuPendek(item.waktu_buka)) + "</span>";
        }

        const idAbs = parseInt(item.id_absensi, 10);
        return (
            '<div class="d-flex flex-wrap gap-2">' +
            '<button type="button" class="btn-submit-attendance js-btn-hadir" data-id-absensi="' + idAbs + '">Hadir</button>' +
            '<button type="button" class="btn btn-sm btn-outline-warning fw-semibold js-btn-izin" data-id-absensi="' + idAbs +
            '" data-bs-toggle="modal" data-bs-target="#modalIzinAbsensi" style="border-radius: 6px;">Izin / Sakit</button>' +
            "</div>"
        );
    }

    async function submitAttendance(payload) {
        SiswaCommon.hideMessage("hadirMessage");
        try {
            const res = await apiRequest(API.hadir, {
                method: "POST",
                body: payload
            });
            SiswaCommon.showMessage("hadirMessage", res.message || "Kehadiran berhasil dicatat.", "success");
            await loadAbsensiRows(currentFilterState);
        } catch (err) {
            SiswaCommon.showMessage("hadirMessage", err.message || "Gagal mencatat kehadiran.", "error");
        }
    }

    function renderTable(rows) {
        if (!tbody) return;
        updateCounters(rows);

        if (rows.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-muted small py-3 text-center">Belum ada sesi absensi untuk filter ini.</td></tr>';
            return;
        }

        tbody.innerHTML = rows.map(function (item) {
            const isOpenSelf = item.status === "terbuka" && item.mode === "siswa" && !item.belum_dimulai && !item.status_kehadiran;
            const rowClass = isOpenSelf ? ' class="table-primary-subtle"' : "";
            const mapelText = item.nama_kelas + (item.nama_tahun_ajaran ? (" (" + item.nama_tahun_ajaran + ")") : "");
            const jamBuka = item.waktu_buka ? String(item.waktu_buka).substring(11, 16) : "-";
            const jamTutup = item.waktu_tutup ? String(item.waktu_tutup).substring(11, 16) : "-";
            const jadwalHtml = '<div class="text-muted fw-normal" style="font-size: 0.76rem;">Buka: ' +
                SiswaCommon.escapeHtml(jamBuka) + ' &bull; Tutup: ' + SiswaCommon.escapeHtml(jamTutup) + '</div>';

            return (
                "<tr" + rowClass + ">" +
                '<td class="fw-semibold">' + SiswaCommon.escapeHtml(SiswaCommon.formatTanggalSaja(item.tanggal)) + jadwalHtml + "</td>" +
                "<td>" + SiswaCommon.escapeHtml(mapelText) + "</td>" +
                "<td>" + formatWaktuOrAction(item) + "</td>" +
                "<td>" + formatStatusBadge(item) + "</td>" +
                "<td>" + SiswaCommon.escapeHtml(item.catatan_siswa || item.catatan_pengajar || "-") + "</td>" +
                "</tr>"
            );
        }).join("");

        tbody.querySelectorAll(".js-btn-hadir").forEach(function (btn) {
            btn.addEventListener("click", async function () {
                const idAbs = parseInt(btn.getAttribute("data-id-absensi"), 10);
                if (!idAbs) return;
                btn.disabled = true;
                btn.textContent = "Menyimpan...";
                try {
                    await submitAttendance({ id_absensi: idAbs, status: "hadir" });
                } finally {
                    btn.disabled = false;
                    btn.textContent = "Hadir";
                }
            });
        });

        tbody.querySelectorAll(".js-btn-izin").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const idAbs = btn.getAttribute("data-id-absensi") || "";
                if (izinIdInput) izinIdInput.value = idAbs;
                if (izinCatatanInput) izinCatatanInput.value = "";
            });
        });
    }

    async function loadAbsensiRows(state) {
        if (!tbody) return;
        currentFilterState = state || currentFilterState;
        const idKelas = currentFilterState.idKelas || "";
        const allowed = currentFilterState.allowedKelasIds;

        tbody.innerHTML = '<tr><td colspan="5" class="text-muted small py-3">Memuat riwayat absensi...</td></tr>';

        if (classTitleEl) {
            if (!idKelas) {
                classTitleEl.textContent = currentFilterState.namaTahunAjaran
                    ? ("Semua Mata Pelajaran • TA " + currentFilterState.namaTahunAjaran)
                    : "Semua Mata Pelajaran";
            } else {
                const found = kelasCache.find(function (k) { return String(k.id_kelas) === String(idKelas); });
                classTitleEl.textContent = found ? found.nama_kelas : "Mata Pelajaran Terpilih";
            }
        }

        const url = API.absensiList + (idKelas ? ("?id_kelas=" + encodeURIComponent(idKelas)) : "");
        try {
            const res = await apiRequest(url, { method: "GET" });
            const rows = res.data || [];
            const scoped = (!idKelas && allowed)
                ? rows.filter(function (r) { return allowed.has(String(r.id_kelas)); })
                : rows;
            renderTable(scoped);
        } catch (err) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-danger small py-3">Gagal memuat data absensi.</td></tr>';
            SiswaCommon.showMessage("hadirMessage", err.message || "Gagal memuat absensi.", "error");
        }
    }

    if (btnKirimIzin) {
        btnKirimIzin.addEventListener("click", async function () {
            const idAbs = izinIdInput ? parseInt(izinIdInput.value, 10) : 0;
            const jenis = izinJenisSelect ? izinJenisSelect.value : "izin";
            const alasan = izinCatatanInput ? izinCatatanInput.value.trim() : "";

            if (!idAbs || idAbs < 1) {
                SiswaCommon.showMessage("hadirMessage", "Sesi absensi tidak dipilih.", "error");
                return;
            }
            if (!alasan) {
                SiswaCommon.showMessage("hadirMessage", "Alasan izin/sakit wajib diisi.", "error");
                return;
            }

            const statusToSend = jenis === "sakit" ? "sakit" : "izin";
            await submitAttendance({
                id_absensi: idAbs,
                status: statusToSend,
                catatan: alasan.slice(0, 255)
            });

            if (izinModalEl && window.bootstrap) {
                const modal = window.bootstrap.Modal.getInstance(izinModalEl);
                if (modal) modal.hide();
            }
        });
    }

    // Kompatibilitas form lama (#hadirForm)
    const legacyForm = document.getElementById("hadirForm");
    if (legacyForm) {
        legacyForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const idAbsensi = parseInt((document.getElementById("idAbsensi") || {}).value, 10);
            if (!idAbsensi || idAbsensi < 1) {
                SiswaCommon.showMessage("hadirMessage", "ID absensi wajib valid.", "error");
                return;
            }
            await submitAttendance({ id_absensi: idAbsensi, status: "hadir" });
        });
    }

    async function init() {
        if (!tbody) return;

        await SiswaCommon.bindTahunAjaranAndMapelFilter({
            taSelect: filterTahunEl,
            mapelSelect: filterSelect,
            syncUrl: true,
            onFilterChange: function (state) {
                kelasCache = state.kelasCache || [];
                loadAbsensiRows(state);
            }
        });
    }

    init();
})();
