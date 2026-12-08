/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-absensi.js
GUNA FILE   : Fitur absensi pengajar terpadu tanpa input ID manual:
              - Buka sesi absensi baru (mode siswa / manual + jam buka & tutup)
              - Daftar sesi absensi per kelas / semua kelas yang diampu
              - Lihat kehadiran siswa + Tutup sesi tergabung di panel kehadiran
              - Submit status kehadiran (Hadir / Izin / Sakit / Alpa) beserta
                keterangan alasan izin/sakit dari pengajar
================================================================================
*/

(function () {
    "use strict";

    if (!PengajarCommon.initPage()) return;

    const API = {
        list:       "../../backend/api/pengajar/absensi/list.php",
        open:       "../../backend/api/absensi/open.php",
        close:      "../../backend/api/absensi/close.php",
        attendance: "../../backend/api/pengajar/absensi/attendance.php",
        setStatus:  "../../backend/api/pengajar/absensi/set_status.php"
    };

    const STATUS_OPTIONS = [
        { value: "",      label: "-- Belum Diisi --" },
        { value: "hadir", label: "Hadir" },
        { value: "izin",  label: "Izin" },
        { value: "sakit", label: "Sakit" },
        { value: "alpa",  label: "Alpa" }
    ];

    const openForm = document.getElementById("openAbsensiForm");
    const kelasSelect = document.getElementById("absensiKelas");
    const tanggalInput = document.getElementById("absensiTanggal");
    const modeSelect = document.getElementById("absensiMode");
    const jamBukaInput = document.getElementById("absensiJamBuka");
    const jamTutupInput = document.getElementById("absensiJamTutup");
    const modeHintEl = document.getElementById("absensiModeHint");

    const filterKelasEl = document.getElementById("filterKelasAbsensi");
    const rekapLinkEl = document.getElementById("rekapAbsensiLink");
    const sesiTbody = document.getElementById("sesiAbsensiTableBody");

    const detailPanel = document.getElementById("attendanceDetailPanel");
    const badgeStatusEl = document.getElementById("attendanceBadgeStatus");
    const headingTitleEl = document.getElementById("attendanceHeadingTitle");
    const metaEl = document.getElementById("attendanceMeta");
    const statEl = document.getElementById("attendanceStat");
    const detailTbody = document.getElementById("attendanceTableBody");
    const btnMarkAllHadir = document.getElementById("btnMarkAllHadir");
    const btnInlineClose = document.getElementById("btnInlineCloseSesi");
    const btnSaveAttendance = document.getElementById("saveAttendanceButton");

    let activeSessionId = null;
    let initialStudentState = {};

    function escapeAttr(val) {
        return String(val == null ? "" : val)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function getTodayYmd() {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, "0");
        const dd = String(now.getDate()).padStart(2, "0");
        return yyyy + "-" + mm + "-" + dd;
    }

    function formatMinutes(totalMin) {
        const h = Math.floor(totalMin / 60);
        const m = totalMin % 60;
        return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
    }

    function setDefaultJam() {
        if (!jamBukaInput || !jamTutupInput) return;
        const now = new Date();
        const curMin = now.getHours() * 60 + now.getMinutes();
        const endMin = Math.min(curMin + 120, 23 * 60 + 59);
        const startMin = endMin <= curMin ? Math.max(0, endMin - 60) : curMin;
        jamBukaInput.value = formatMinutes(startMin);
        jamTutupInput.value = formatMinutes(endMin);
    }

    function syncModeUi(forceDefaultTime) {
        if (!modeSelect) return;
        const mode = modeSelect.value;
        if (mode === "manual") {
            if (modeHintEl) {
                modeHintEl.textContent = "Mode Manual: Pengajar mencatat langsung kehadiran & alasan izin/sakit siswa. Jam bersifat opsional.";
            }
            if (jamBukaInput) jamBukaInput.value = "";
            if (jamTutupInput) jamTutupInput.value = "";
        } else {
            if (modeHintEl) {
                modeHintEl.textContent = "Mode Siswa: Siswa dapat menekan Hadir atau Izin/Sakit mandiri sebelum Jam Tutup.";
            }
            if (forceDefaultTime || (!jamBukaInput.value && !jamTutupInput.value)) {
                setDefaultJam();
            }
        }
    }

    function extractTimeShort(dtStr) {
        if (!dtStr) return "-";
        const parts = String(dtStr).split(" ");
        if (parts.length >= 2) {
            return parts[1].substring(0, 5);
        }
        return dtStr;
    }

    async function loadSessionList() {
        if (!sesiTbody) return;
        sesiTbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">Memuat daftar sesi absensi...</td></tr>';

        const selectedKelas = filterKelasEl ? filterKelasEl.value : "";
        if (rekapLinkEl) {
            rekapLinkEl.href = selectedKelas
                ? ("absensi-report.html?id_kelas=" + encodeURIComponent(selectedKelas))
                : "absensi-report.html";
        }

        const url = API.list + (selectedKelas ? ("?id_kelas=" + encodeURIComponent(selectedKelas)) : "");

        try {
            const res = await apiRequest(url, { method: "GET" });
            const payload = res.data || {};
            const rows = payload.sesi || [];

            if (rows.length === 0) {
                sesiTbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">Belum ada sesi absensi. Silakan buka sesi baru pada form di atas.</td></tr>';
                return;
            }

            sesiTbody.innerHTML = rows.map(function (item, idx) {
                const idAbs = parseInt(item.id_absensi, 10);
                const isOpen = item.status === "terbuka";
                const isSelected = activeSessionId === idAbs;
                const statusBadge = isOpen
                    ? (item.belum_dimulai
                        ? '<span class="badge bg-info-subtle text-info border border-info-subtle">Terjadwal</span>'
                        : '<span class="badge bg-success-subtle text-success border border-success-subtle">Terbuka</span>')
                    : '<span class="badge bg-secondary-subtle text-secondary border">Tertutup</span>';

                const modeText = item.mode === "manual" ? "Manual" : "Mandiri Siswa";
                const jamText = extractTimeShort(item.waktu_buka) + " – " + extractTimeShort(item.waktu_tutup);
                const rekapHisa =
                    (item.jumlah_hadir || 0) + " / " +
                    (item.jumlah_izin || 0) + " / " +
                    (item.jumlah_sakit || 0) + " / " +
                    (item.jumlah_alpa || 0);

                let actions =
                    '<button type="button" class="btn btn-sm ' + (isSelected ? "btn-primary" : "btn-outline-primary") +
                    ' fw-semibold js-lihat-kehadiran" data-id="' + idAbs + '">' +
                    (isSelected ? "Sedang Dibuka" : "Lihat Kehadiran") +
                    "</button>";

                if (isOpen) {
                    actions +=
                        ' <button type="button" class="btn btn-sm btn-outline-danger fw-semibold js-tutup-sesi" data-id="' +
                        idAbs + '">Tutup</button>';
                }

                return (
                    "<tr" + (isSelected ? ' class="table-primary"' : "") + ">" +
                    "<td>" + (idx + 1) + "</td>" +
                    '<td class="fw-semibold">' + PengajarCommon.escapeHtml(item.tanggal) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(item.nama_kelas || "-") + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(jamText) + "</td>" +
                    "<td>" + PengajarCommon.escapeHtml(modeText) + "</td>" +
                    "<td>" + statusBadge + "</td>" +
                    "<td><span class=\"fw-semibold\">" + PengajarCommon.escapeHtml(rekapHisa) + "</span></td>" +
                    '<td class="text-center">' + actions + "</td>" +
                    "</tr>"
                );
            }).join("");
        } catch (err) {
            sesiTbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-danger">Gagal memuat daftar sesi.</td></tr>';
            PengajarCommon.showMessage("sesiListMessage", err.message || "Gagal memuat daftar sesi absensi.", "error");
        }
    }

    function buildStudentAttendanceRow(item, index) {
        const idSiswa = parseInt(item.id_siswa, 10);
        const curStatus = item.status_kehadiran ? String(item.status_kehadiran).toLowerCase() : "";

        const optionsHtml = STATUS_OPTIONS.map(function (opt) {
            const sel = opt.value === curStatus ? " selected" : "";
            return '<option value="' + opt.value + '"' + sel + ">" + opt.label + "</option>";
        }).join("");

        const alasanSiswa = item.catatan_siswa
            ? '<span class="text-dark">' + PengajarCommon.escapeHtml(item.catatan_siswa) + "</span>"
            : '<span class="text-muted small">-</span>';

        return (
            '<tr data-id-siswa="' + idSiswa + '">' +
            "<td>" + (index + 1) + "</td>" +
            "<td><code>" + PengajarCommon.escapeHtml(item.kode_siswa || "-") + "</code></td>" +
            '<td class="fw-semibold">' + PengajarCommon.escapeHtml(item.nama || "-") + "</td>" +
            '<td><select class="form-select form-select-sm select-status-kehadiran">' + optionsHtml + "</select></td>" +
            "<td>" + alasanSiswa + "</td>" +
            '<td><input type="text" class="form-control form-control-sm input-catatan-pengajar" maxlength="255" ' +
            'placeholder="Alasan izin / sakit..." value="' + escapeAttr(item.catatan_pengajar || "") + '"></td>' +
            '<td class="small text-muted">' + PengajarCommon.escapeHtml(item.waktu_absen || "-") + "</td>" +
            "</tr>"
        );
    }

    async function openAttendancePanel(idAbsensi, preserveAlert) {
        if (!detailPanel || !detailTbody) return;
        activeSessionId = idAbsensi;
        detailPanel.hidden = false;
        if (!preserveAlert) {
            PengajarCommon.hideMessage("attendanceMessage");
        }
        detailTbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">Memuat rincian kehadiran siswa...</td></tr>';

        try {
            const res = await apiRequest(API.attendance + "?id_absensi=" + encodeURIComponent(idAbsensi), { method: "GET" });
            const payload = res.data || {};
            const abs = payload.absensi || {};
            const stat = payload.statistik || {};
            const siswaList = payload.siswa || [];
            const isOpen = abs.status === "terbuka";

            if (headingTitleEl) {
                headingTitleEl.textContent = (abs.nama_kelas || "Kelas") + " — Pertemuan " + (abs.tanggal || "-");
            }
            if (badgeStatusEl) {
                badgeStatusEl.textContent = isOpen ? "Sesi Terbuka (Aktif)" : "Sesi Tertutup";
                badgeStatusEl.className = isOpen
                    ? "badge bg-success-subtle text-success border border-success-subtle mb-1"
                    : "badge bg-secondary-subtle text-secondary border mb-1";
            }
            if (btnInlineClose) {
                btnInlineClose.hidden = !isOpen;
                btnInlineClose.disabled = false;
                btnInlineClose.textContent = "Tutup Sesi Absensi";
            }
            if (metaEl) {
                metaEl.textContent =
                    "Mode: " + (abs.mode === "manual" ? "Manual (Pengajar)" : "Mandiri (Siswa)") +
                    " • Jam Buka: " + (abs.waktu_buka || "-") +
                    " • Jam Tutup: " + (abs.waktu_tutup || "-");
            }
            if (statEl) {
                statEl.textContent =
                    "Total Siswa: " + (stat.jumlah_siswa || 0) +
                    " | Hadir: " + (stat.hadir || 0) +
                    " | Izin: " + (stat.izin || 0) +
                    " | Sakit: " + (stat.sakit || 0) +
                    " | Alpa: " + (stat.alpa || 0) +
                    " | Belum Absen: " + (stat.belum_absen || 0);
            }

            initialStudentState = {};
            if (siswaList.length === 0) {
                detailTbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada siswa yang terdaftar pada kelas ini.</td></tr>';
                if (btnSaveAttendance) btnSaveAttendance.disabled = true;
                if (btnMarkAllHadir) btnMarkAllHadir.disabled = true;
            } else {
                if (btnSaveAttendance) btnSaveAttendance.disabled = false;
                if (btnMarkAllHadir) btnMarkAllHadir.disabled = false;

                siswaList.forEach(function (s) {
                    initialStudentState[parseInt(s.id_siswa, 10)] = {
                        status: s.status_kehadiran ? String(s.status_kehadiran).toLowerCase() : "",
                        catatan: (s.catatan_pengajar || "").trim()
                    };
                });
                detailTbody.innerHTML = siswaList.map(buildStudentAttendanceRow).join("");
            }

            loadSessionList();
        } catch (err) {
            detailTbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-danger">Gagal memuat data kehadiran.</td></tr>';
            PengajarCommon.showMessage("attendanceMessage", err.message || "Gagal mengambil data kehadiran.", "error");
        }
    }

    async function closeSessionById(idAbsensi, triggerBtn) {
        if (!idAbsensi) return;
        if (!window.confirm("Tutup sesi absensi ini sekarang? Siswa tidak dapat mengirim presensi mandiri setelah sesi ditutup.")) {
            return;
        }

        PengajarCommon.hideMessage("sesiListMessage");
        PengajarCommon.hideMessage("attendanceMessage");
        if (triggerBtn) {
            triggerBtn.disabled = true;
            triggerBtn.textContent = "Menutup...";
        }

        try {
            const res = await apiRequest(API.close, {
                method: "POST",
                body: { id_absensi: idAbsensi }
            });
            const msg = res.message || "Sesi absensi berhasil ditutup.";
            PengajarCommon.showMessage("sesiListMessage", msg, "success");
            if (activeSessionId === idAbsensi) {
                await openAttendancePanel(idAbsensi, true);
                PengajarCommon.showMessage("attendanceMessage", msg, "success");
            } else {
                await loadSessionList();
            }
        } catch (err) {
            PengajarCommon.showMessage("sesiListMessage", err.message || "Gagal menutup sesi absensi.", "error");
            if (triggerBtn) {
                triggerBtn.disabled = false;
                triggerBtn.textContent = "Tutup Sesi Absensi";
            }
        }
    }

    async function saveAttendanceChanges() {
        if (!activeSessionId || !detailTbody) return;
        PengajarCommon.hideMessage("attendanceMessage");

        const entries = [];
        const missingStatusNames = [];

        detailTbody.querySelectorAll("tr[data-id-siswa]").forEach(function (tr) {
            const idSiswa = parseInt(tr.getAttribute("data-id-siswa"), 10);
            const statusEl = tr.querySelector(".select-status-kehadiran");
            const catatanEl = tr.querySelector(".input-catatan-pengajar");
            const statusVal = statusEl ? statusEl.value : "";
            const catatanVal = catatanEl ? catatanEl.value.trim() : "";

            if (!statusVal) {
                if (catatanVal !== "") {
                    missingStatusNames.push(tr.children[2].textContent.trim());
                }
                return;
            }

            const prev = initialStudentState[idSiswa] || { status: "", catatan: "" };
            if (statusVal !== prev.status || catatanVal !== prev.catatan) {
                entries.push({
                    id_siswa: idSiswa,
                    status: statusVal,
                    catatan: catatanVal
                });
            }
        });

        if (missingStatusNames.length > 0) {
            PengajarCommon.showMessage(
                "attendanceMessage",
                "Pilih status (Izin / Sakit / Hadir / Alpa) terlebih dahulu untuk siswa: " + missingStatusNames.join(", ") + ".",
                "error"
            );
            return;
        }

        if (entries.length === 0) {
            PengajarCommon.showMessage("attendanceMessage", "Belum ada perubahan status atau alasan kehadiran untuk disimpan.", "error");
            return;
        }

        PengajarCommon.setButtonLoading(btnSaveAttendance, true, "Simpan Kehadiran & Alasan");

        try {
            const res = await apiRequest(API.setStatus, {
                method: "POST",
                body: {
                    id_absensi: activeSessionId,
                    data: entries
                }
            });
            await openAttendancePanel(activeSessionId, true);
            PengajarCommon.showMessage("attendanceMessage", res.message || "Kehadiran dan alasan izin/sakit berhasil disimpan.", "success");
        } catch (err) {
            PengajarCommon.showMessage("attendanceMessage", err.message || "Gagal menyimpan data kehadiran.", "error");
        } finally {
            PengajarCommon.setButtonLoading(btnSaveAttendance, false, "Simpan Kehadiran & Alasan");
        }
    }

    if (openForm) {
        openForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            PengajarCommon.hideMessage("openAbsensiMessage");

            const idKelas = kelasSelect ? parseInt(kelasSelect.value, 10) : 0;
            const tanggal = tanggalInput ? tanggalInput.value : "";
            const mode = modeSelect && modeSelect.value === "manual" ? "manual" : "siswa";
            const jamBuka = jamBukaInput ? jamBukaInput.value : "";
            const jamTutup = jamTutupInput ? jamTutupInput.value : "";
            const btn = document.getElementById("openAbsensiButton");

            if (!idKelas || idKelas < 1) {
                PengajarCommon.showMessage("openAbsensiMessage", "Silakan pilih kelas terlebih dahulu.", "error");
                return;
            }
            if (!tanggal) {
                PengajarCommon.showMessage("openAbsensiMessage", "Tanggal pertemuan wajib diisi.", "error");
                return;
            }
            if (mode === "siswa" && (!jamBuka || !jamTutup)) {
                PengajarCommon.showMessage("openAbsensiMessage", "Jam buka dan jam tutup wajib diisi untuk mode mandiri siswa.", "error");
                return;
            }
            if (jamBuka && jamTutup && jamTutup <= jamBuka) {
                PengajarCommon.showMessage("openAbsensiMessage", "Jam tutup harus lebih akhir dari jam buka.", "error");
                return;
            }

            const payload = {
                id_kelas: idKelas,
                tanggal: tanggal,
                mode: mode
            };
            if (jamBuka && jamTutup) {
                payload.jam_buka = jamBuka;
                payload.jam_tutup = jamTutup;
            }

            PengajarCommon.setButtonLoading(btn, true, "+ Buka Sesi Absensi");

            try {
                const res = await apiRequest(API.open, {
                    method: "POST",
                    body: payload
                });
                const idBaru = res.data && res.data.id_absensi ? parseInt(res.data.id_absensi, 10) : null;
                PengajarCommon.showMessage("openAbsensiMessage", res.message || "Sesi absensi berhasil dibuka.", "success");

                await loadSessionList();
                if (idBaru) {
                    await openAttendancePanel(idBaru, false);
                }
            } catch (err) {
                const existingId = err.data && err.data.data && err.data.data.id_absensi
                    ? parseInt(err.data.data.id_absensi, 10)
                    : null;
                PengajarCommon.showMessage("openAbsensiMessage", err.message || "Gagal membuka sesi absensi.", "error");
                if (existingId) {
                    await openAttendancePanel(existingId, false);
                }
            } finally {
                PengajarCommon.setButtonLoading(btn, false, "+ Buka Sesi Absensi");
            }
        });
    }

    if (modeSelect) {
        modeSelect.addEventListener("change", function () {
            syncModeUi(false);
        });
    }

    if (filterKelasEl) {
        filterKelasEl.addEventListener("change", function () {
            loadSessionList();
        });
    }

    if (sesiTbody) {
        sesiTbody.addEventListener("click", function (event) {
            const lihatBtn = event.target.closest(".js-lihat-kehadiran");
            if (lihatBtn) {
                const idAbs = parseInt(lihatBtn.getAttribute("data-id"), 10);
                if (idAbs) {
                    openAttendancePanel(idAbs, false);
                    if (detailPanel) {
                        detailPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
                    }
                }
                return;
            }

            const tutupBtn = event.target.closest(".js-tutup-sesi");
            if (tutupBtn) {
                const idAbs = parseInt(tutupBtn.getAttribute("data-id"), 10);
                if (idAbs) closeSessionById(idAbs, tutupBtn);
            }
        });
    }

    if (btnInlineClose) {
        btnInlineClose.addEventListener("click", function () {
            if (activeSessionId) {
                closeSessionById(activeSessionId, btnInlineClose);
            }
        });
    }

    if (btnMarkAllHadir && detailTbody) {
        btnMarkAllHadir.addEventListener("click", function () {
            detailTbody.querySelectorAll("tr[data-id-siswa] .select-status-kehadiran").forEach(function (sel) {
                if (!sel.value) {
                    sel.value = "hadir";
                }
            });
        });
    }

    if (btnSaveAttendance) {
        btnSaveAttendance.addEventListener("click", saveAttendanceChanges);
    }

    async function init() {
        const kelasList = await PengajarCommon.ensureKelasLoaded();
        const params = new URLSearchParams(window.location.search);
        const idKelasUrl = params.get("id_kelas") || "";

        PengajarCommon.fillSelect(
            "absensiKelas",
            kelasList,
            "id_kelas",
            function (item) { return item.nama_kelas; },
            idKelasUrl || (kelasList[0] ? kelasList[0].id_kelas : null)
        );

        if (filterKelasEl) {
            const defaultFilterId = idKelasUrl || (kelasList[0] ? String(kelasList[0].id_kelas) : "");
            let filterHtml = "";
            if (kelasList.length === 0) {
                filterHtml = '<option value="">Belum ada kelas diampu</option>';
            } else {
                kelasList.forEach(function (k) {
                    const sel = String(k.id_kelas) === String(defaultFilterId) ? " selected" : "";
                    filterHtml += '<option value="' + PengajarCommon.escapeHtml(k.id_kelas) + '"' + sel + ">" +
                        PengajarCommon.escapeHtml(k.nama_kelas) + "</option>";
                });
            }
            filterKelasEl.innerHTML = filterHtml;
        }

        if (tanggalInput && !tanggalInput.value) {
            tanggalInput.value = getTodayYmd();
        }
        syncModeUi(true);

        await loadSessionList();
    }

    init();
})();
