/*
================================================================================
LOKASI FILE : frontend/assets/js/admin.js
GUNA FILE   : Logika bersama halaman admin:
              - Proteksi role, logout, tampil nama
              - Buat kelas / pengajar / siswa
              - Mengirim email pengajar dan siswa ke API
              - Assign pengajar & siswa (dropdown)
              - Muat daftar ke tabel & select
================================================================================
*/

(function () {
    "use strict";

    const API = {
        kelasCreate:        "../../backend/api/kelas/create.php",
        kelasList:          "../../backend/api/admin/kelas/list.php",
        tahunAjaranList:    "../../backend/api/tahun_ajaran/list.php",
        pengajarCreate:     "../../backend/api/pengajar/create.php",
        pengajarList:       "../../backend/api/admin/pengajar/list.php",
        pengajarAssign:     "../../backend/api/admin/pengajar/assign.php",
        pengajarUnassign:   "../../backend/api/admin/pengajar/unassign.php",
        pengajarAssignments:"../../backend/api/admin/pengajar/assignments.php",
        siswaCreate:        "../../backend/api/siswa/create.php",
        siswaList:          "../../backend/api/admin/siswa/list.php",
        siswaAssign:        "../../backend/api/admin/siswa/assign.php",
        userDelete:         "../../backend/api/admin/users/delete.php",
        userRestore:        "../../backend/api/admin/users/restore.php",
        userDeleted:        "../../backend/api/admin/users/deleted.php"
    };

    // ---------- Proteksi ----------
    const user = requireAuth("admin");
    if (!user) return;

    const welcomeEl = document.getElementById("welcomeText");
    if (welcomeEl) {
        welcomeEl.textContent = "Admin: " + (user.nama || "-");
    }

    const logoutBtn = document.getElementById("logoutButton");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            logout();
        });
    }

    // ---------- Helper UI ----------
    function showMessage(elementId, text, type) {
        const el = document.getElementById(elementId);
        if (!el) return;

        el.hidden = false;
        el.classList.remove("d-none", "alert-success", "alert-danger");
        el.textContent = text;
        el.dataset.type = type || "error";
        if (type === "success") {
            el.classList.add("alert-success");
            el.style.background = "#e8f8e8";
            el.style.borderColor = "#2e7d32";
            el.style.color = "#1b5e20";
        } else {
            el.classList.add("alert-danger");
            el.style.background = "#fdecea";
            el.style.borderColor = "#c62828";
            el.style.color = "#b71c1c";
        }
    }

    function hideMessage(elementId) {
        const el = document.getElementById(elementId);
        if (!el) return;

        el.hidden = true;
        if (el.classList.contains("alert")) {
            el.classList.add("d-none");
        }
        el.textContent = "";
    }

    function setButtonLoading(button, isLoading, labelIdle) {
        if (!button) return;

        button.disabled = isLoading;
        button.textContent = isLoading ? "Memproses..." : labelIdle;
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text == null ? "" : String(text);
        return div.innerHTML;
    }

    /**
     * Mengisi elemen select dengan data dari API.
     */
    function fillSelect(selectId, items, valueKey, labelFn, selectedValue) {
        const select = document.getElementById(selectId);
        if (!select) return;

        if (!items || items.length === 0) {
            select.innerHTML = '<option value="">-- Tidak ada data --</option>';
            return;
        }

        let html = '<option value="">-- Pilih --</option>';

        items.forEach(function (item) {
            const value = item[valueKey];
            const selected =
                selectedValue != null &&
                String(value) === String(selectedValue)
                    ? " selected"
                    : "";

            html +=
                '<option value="' + escapeHtml(value) + '"' + selected + ">" +
                escapeHtml(labelFn(item)) +
                "</option>";
        });

        select.innerHTML = html;
    }

    // ---------- Muat daftar kelas ----------
    async function loadKelasList() {
        const tbody = document.getElementById("kelasTableBody");
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="5">Memuat data...</td></tr>';

        try {
            const result = await apiRequest(API.kelasList, {
                method: "GET"
            });

            const rows = result.data || [];

            if (rows.length === 0) {
                tbody.innerHTML =
                    '<tr><td colspan="5">Belum ada data kelas.</td></tr>';
                return;
            }

                       tbody.innerHTML = rows.map(function (item, index) {
                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    "<td>" + escapeHtml(item.nama_kelas) + "</td>" +
                    "<td>" + escapeHtml(item.nama_tahun_ajaran || "-") + "</td>" +
                    "<td>" + escapeHtml(item.semester || "-") + "</td>" +
                    "<td>" +
                    '<a href="kelas-anggota.html?id_kelas=' +
                    encodeURIComponent(item.id_kelas) +
                    '">Atur Anggota</a>' +
                    ' | <button type="button" class="btn-atur-tahun"' +
                    ' data-id="' + Number(item.id_kelas) + '"' +
                    ' data-tahun="' + (item.id_tahun_ajaran ? Number(item.id_tahun_ajaran) : "") + '"' +
                    ' data-semester="' + escapeHtml(item.semester || "") + '">Atur Tahun Ajaran</button>' +
                    "</td>" +
                    "</tr>"
                );
            }).join("");

        } catch (error) {
            tbody.innerHTML =
                '<tr><td colspan="5">Gagal memuat: ' +
                escapeHtml(error.message) +
                "</td></tr>";
        }
    }

    function showAdminAlert(text, type) {
        const el = document.getElementById("adminUsersMessage");
        if (!el) return;
        el.classList.remove("d-none", "alert-success", "alert-danger");
        el.classList.add(type === "success" ? "alert-success" : "alert-danger");
        el.textContent = text;
    }

    async function handleDeleteUser(role, id, label) {
        if (!window.confirm("Nonaktifkan / hapus akun " + role + " \"" + label + "\"?\n(Jika masih punya riwayat kelas/nilai akan di-Soft Delete dan dapat dipulihkan.)")) {
            return;
        }
        try {
            const res = await apiRequest(API.userDelete, {
                method: "POST",
                body: { role: role, id: id, mode: "conditional" }
            });
            showAdminAlert(res.message || "Akun berhasil diproses.", "success");
            const q = (document.getElementById("cariPenggunaInput") || {}).value || "";
            loadPengajarList(q);
            loadSiswaList(q);
            loadRecoveryAndAudit();
        } catch (err) {
            showAdminAlert(err.message || "Gagal menghapus akun.", "error");
        }
    }

    async function handleRestoreUser(role, id, label) {
        if (!window.confirm("Pulihkan akun " + role + " \"" + label + "\" agar aktif kembali?")) {
            return;
        }
        try {
            const res = await apiRequest(API.userRestore, {
                method: "POST",
                body: { role: role, id: id }
            });
            showAdminAlert(res.message || "Akun berhasil dipulihkan.", "success");
            loadPengajarList();
            loadSiswaList();
            loadRecoveryAndAudit();
        } catch (err) {
            showAdminAlert(err.message || "Gagal memulihkan akun.", "error");
        }
    }

    async function loadRecoveryAndAudit() {
        const delBody = document.getElementById("deletedUsersTableBody");
        const auditBody = document.getElementById("auditLogsTableBody");
        if (!delBody && !auditBody) return;

        try {
            const res = await apiRequest(API.userDeleted, { method: "GET" });
            const data = res.data || {};
            const deleted = data.deleted_users || [];
            const logs = data.audit_logs || [];

            if (delBody) {
                if (deleted.length === 0) {
                    delBody.innerHTML = '<tr><td colspan="6" class="text-center py-3 text-muted">Tidak ada akun nonaktif saat ini.</td></tr>';
                } else {
                    delBody.innerHTML = deleted.map(function (u, i) {
                        return (
                            "<tr>" +
                            "<td>" + (i + 1) + "</td>" +
                            "<td>" + escapeHtml(u.role) + "</td>" +
                            "<td>" + escapeHtml(u.kode) + "</td>" +
                            "<td>" + escapeHtml(u.nama) + "</td>" +
                            "<td>" + escapeHtml(u.deleted_at || "-") + "</td>" +
                            '<td><button type="button" class="btn btn-sm btn-outline-success js-restore-user"' +
                            ' data-role="' + escapeHtml(u.role) + '" data-id="' + Number(u.id) + '" data-nama="' + escapeHtml(u.nama) + '">Pulihkan</button></td>' +
                            "</tr>"
                        );
                    }).join("");

                    delBody.querySelectorAll(".js-restore-user").forEach(function (btn) {
                        btn.addEventListener("click", function () {
                            handleRestoreUser(btn.getAttribute("data-role"), Number(btn.getAttribute("data-id")), btn.getAttribute("data-nama"));
                        });
                    });
                }
            }

            if (auditBody) {
                if (logs.length === 0) {
                    auditBody.innerHTML = '<tr><td colspan="4" class="text-center py-3 text-muted">Belum ada catatan aktivitas admin.</td></tr>';
                } else {
                    auditBody.innerHTML = logs.map(function (l) {
                        return (
                            "<tr>" +
                            "<td>" + escapeHtml(l.created_at) + "</td>" +
                            "<td>" + escapeHtml(l.nama_admin + " (" + l.kode_admin + ")") + "</td>" +
                            "<td><code>" + escapeHtml(l.aksi) + "</code></td>" +
                            "<td>" + escapeHtml(l.detail || "-") + "</td>" +
                            "</tr>"
                        );
                    }).join("");
                }
            }
        } catch (err) {
            if (delBody) delBody.innerHTML = '<tr><td colspan="6" class="text-danger py-3">' + escapeHtml(err.message) + "</td></tr>";
        }
    }

    // ---------- Muat daftar pengajar ----------
    async function loadPengajarList(keyword) {
        const tbody = document.getElementById("pengajarTableBody");
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="6">Memuat data...</td></tr>';
        const q = typeof keyword === "string" ? keyword.trim() : "";
        const url = API.pengajarList + (q ? ("?q=" + encodeURIComponent(q)) : "");

        try {
            const result = await apiRequest(url, {
                method: "GET"
            });

            const rows = result.data || [];

            if (rows.length === 0) {
                tbody.innerHTML =
                    '<tr><td colspan="6">Belum ada data pengajar.</td></tr>';
                return;
            }

            tbody.innerHTML = rows.map(function (item, index) {
                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    "<td>" + escapeHtml(item.kode_pengajar) + "</td>" +
                    "<td>" + escapeHtml(item.nama) + "</td>" +
                    "<td>" + escapeHtml(item.email || "-") + "</td>" +
                    "<td>Pengajar</td>" +
                    '<td><button type="button" class="btn btn-sm btn-outline-danger js-delete-user"' +
                    ' data-role="pengajar" data-id="' + Number(item.id_pengajar) + '" data-nama="' + escapeHtml(item.nama) + '">Hapus</button></td>' +
                    "</tr>"
                );
            }).join("");

            tbody.querySelectorAll(".js-delete-user").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    handleDeleteUser(btn.getAttribute("data-role"), Number(btn.getAttribute("data-id")), btn.getAttribute("data-nama"));
                });
            });

        } catch (error) {
            tbody.innerHTML =
                '<tr><td colspan="6">Gagal memuat: ' +
                escapeHtml(error.message) +
                "</td></tr>";
        }
    }

    // ---------- Muat daftar siswa ----------
    async function loadSiswaList(keyword) {
        const tbody = document.getElementById("siswaTableBody");
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="6">Memuat data...</td></tr>';
        const q = typeof keyword === "string" ? keyword.trim() : "";
        const url = API.siswaList + (q ? ("?q=" + encodeURIComponent(q)) : "");

        try {
            const result = await apiRequest(url, {
                method: "GET"
            });

            const rows = result.data || [];

            if (rows.length === 0) {
                tbody.innerHTML =
                    '<tr><td colspan="6">Belum ada data siswa.</td></tr>';
                return;
            }

            tbody.innerHTML = rows.map(function (item, index) {
                return (
                    "<tr>" +
                    "<td>" + (index + 1) + "</td>" +
                    "<td>" + escapeHtml(item.kode_siswa) + "</td>" +
                    "<td>" + escapeHtml(item.nama) + "</td>" +
                    "<td>" + escapeHtml(item.email || "-") + "</td>" +
                    "<td>Siswa</td>" +
                    '<td><button type="button" class="btn btn-sm btn-outline-danger js-delete-user"' +
                    ' data-role="siswa" data-id="' + Number(item.id_siswa) + '" data-nama="' + escapeHtml(item.nama) + '">Hapus</button></td>' +
                    "</tr>"
                );
            }).join("");

            tbody.querySelectorAll(".js-delete-user").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    handleDeleteUser(btn.getAttribute("data-role"), Number(btn.getAttribute("data-id")), btn.getAttribute("data-nama"));
                });
            });

        } catch (error) {
            tbody.innerHTML =
                '<tr><td colspan="6">Gagal memuat: ' +
                escapeHtml(error.message) +
                "</td></tr>";
        }
    }

    // ---------- Inisialisasi Tab Recovery & Hybrid Search Admin Pengguna ----------
    (function initAdminUserControls() {
        const tabRecovery = document.getElementById("tabPenggunaRecovery");
        const secRecovery = document.getElementById("sectionRecoveryAudit");
        const secSiswa = document.getElementById("sectionTabelSiswa");
        const secPengajar = document.getElementById("sectionTabelPengajar");
        const tabSemua = document.getElementById("tabPenggunaSemua");
        const tabSiswa = document.getElementById("tabPenggunaSiswa");
        const tabPengajar = document.getElementById("tabPenggunaPengajar");

        if (tabRecovery && secRecovery) {
            const resetRegularTabs = function () {
                [tabSemua, tabSiswa, tabPengajar].forEach(function (b) {
                    if (!b) return;
                    b.classList.remove("btn-primary");
                    b.classList.add("btn-outline-secondary");
                });
            };
            const setRecoveryActive = function (isActive) {
                if (isActive) {
                    tabRecovery.classList.remove("btn-outline-warning");
                    tabRecovery.classList.add("btn-warning", "text-dark", "shadow-sm");
                    tabRecovery.setAttribute("aria-selected", "true");
                } else {
                    tabRecovery.classList.remove("btn-warning", "text-dark", "shadow-sm");
                    tabRecovery.classList.add("btn-outline-warning");
                    tabRecovery.setAttribute("aria-selected", "false");
                }
            };

            tabRecovery.addEventListener("click", function () {
                resetRegularTabs();
                setRecoveryActive(true);
                if (secSiswa) secSiswa.classList.add("d-none");
                if (secPengajar) secPengajar.classList.add("d-none");
                secRecovery.classList.remove("d-none");
                loadRecoveryAndAudit();
            });
            [tabSemua, tabSiswa, tabPengajar].forEach(function (btn) {
                if (!btn) return;
                btn.addEventListener("click", function () {
                    setRecoveryActive(false);
                    secRecovery.classList.add("d-none");
                });
            });
        }

        const searchInput = document.getElementById("cariPenggunaInput");
        const searchBtn = document.getElementById("btnCariPengguna");
        const roleFilter = document.getElementById("filterRolePengguna");
        if (searchInput && typeof HybridSearch !== "undefined") {
            HybridSearch.attach({
                inputEl: searchInput,
                datalistId: "suggestPenggunaList",
                buttonEl: searchBtn,
                getType: function () {
                    const r = roleFilter ? roleFilter.value : "semua";
                    return r === "pengajar" ? "pengajar" : "siswa";
                },
                onSearch: function (keyword) {
                    const r = roleFilter ? roleFilter.value : "semua";
                    if (r === "semua" || r === "siswa") loadSiswaList(keyword);
                    if (r === "semua" || r === "pengajar") loadPengajarList(keyword);
                }
            });
        }
    })();

    // ---------- Modul Penugasan Guru (Pilih Kelas & Mata Pelajaran Terpisah + List Penugasan Baru) ----------
    async function handleUnassignPengajar(idKelasPengajar, labelText) {
        if (!idKelasPengajar) return;
        if (!window.confirm("Hapus penugasan guru \"" + labelText + "\"?")) {
            return;
        }
        hideMessage("assignPengajarMessage");
        try {
            const res = await apiRequest(API.pengajarUnassign, {
                method: "POST",
                body: { id_kelas_pengajar: idKelasPengajar }
            });
            showMessage("assignPengajarMessage", res.message || "Penugasan guru berhasil dihapus.", "success");
            await loadPenugasanGuru();
        } catch (err) {
            showMessage("assignPengajarMessage", err.message || "Gagal menghapus penugasan guru.", "error");
        }
    }

    function populateSimpleStringSelect(selectId, list, placeholderText, selectedValue) {
        const sel = document.getElementById(selectId);
        if (!sel) return;
        let html = '<option value="">' + escapeHtml(placeholderText) + "</option>";
        (list || []).forEach(function (val) {
            const isSel = selectedValue && String(val) === String(selectedValue) ? " selected" : "";
            html += '<option value="' + escapeHtml(val) + '"' + isSel + ">" + escapeHtml(val) + "</option>";
        });
        sel.innerHTML = html;
    }

    async function loadPenugasanGuru(customKeyword) {
        const mainTbody = document.getElementById("penugasanTableBody");
        const recentTbody = document.getElementById("recentPenugasanTableBody");
        if (!mainTbody && !recentTbody) return;

        const searchEl = document.getElementById("cariPenugasanInput");
        const filterPengajarEl = document.getElementById("filterPengajarPenugasan");
        const filterKelasEl = document.getElementById("filterKelasPenugasan");
        const totalBadgeEl = document.getElementById("totalPenugasanBadge");

        const q = customKeyword !== undefined
            ? String(customKeyword).trim()
            : (searchEl ? searchEl.value.trim() : "");
        const idPengajarFilter = filterPengajarEl ? filterPengajarEl.value : "";
        const tingkatFilter = filterKelasEl ? filterKelasEl.value : "";

        const qs = [];
        if (q) qs.push("q=" + encodeURIComponent(q));
        if (idPengajarFilter) qs.push("id_pengajar=" + encodeURIComponent(idPengajarFilter));
        if (tingkatFilter) qs.push("tingkat_kelas=" + encodeURIComponent(tingkatFilter));

        const url = API.pengajarAssignments + (qs.length > 0 ? ("?" + qs.join("&")) : "");

        try {
            const res = await apiRequest(url, { method: "GET" });
            const payload = res.data || {};
            const rows = payload.assignments || [];
            const rombelOpts = payload.rombel_options || [];
            const mapelOpts = payload.mapel_options || [];

            if (totalBadgeEl) {
                totalBadgeEl.textContent = rows.length + " Penugasan";
            }

            // Isi dropdown pilih Kelas (Rombel) & Mata Pelajaran terpisah bila belum terisi
            const rombelFormSel = document.getElementById("selectRombelPenugasan");
            if (rombelFormSel && rombelFormSel.options.length <= 1) {
                populateSimpleStringSelect("selectRombelPenugasan", rombelOpts, "-- Pilih Kelas (Rombel) --", "");
            }
            const mapelFormSel = document.getElementById("selectMapelPenugasan");
            if (mapelFormSel && mapelFormSel.options.length <= 1) {
                populateSimpleStringSelect("selectMapelPenugasan", mapelOpts, "-- Pilih Mata Pelajaran --", "");
            }
            if (filterKelasEl && filterKelasEl.options.length <= 1) {
                populateSimpleStringSelect("filterKelasPenugasan", rombelOpts, "Semua Kelas", tingkatFilter);
            }

            if (mainTbody) {
                if (rows.length === 0) {
                    mainTbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">Belum ada data penugasan guru yang sesuai filter.</td></tr>';
                } else {
                    mainTbody.innerHTML = rows.map(function (item, idx) {
                        const periode = (item.nama_tahun_ajaran ? ("TA " + item.nama_tahun_ajaran) : "-") +
                            (item.semester ? (" • " + item.semester.charAt(0).toUpperCase() + item.semester.slice(1)) : "");
                        const labelInfo = item.nama_pengajar + " — " + item.mata_pelajaran + " (" + item.tingkat_kelas + ")";
                        return (
                            "<tr>" +
                            "<td>" + (idx + 1) + "</td>" +
                            "<td><strong>" + escapeHtml(item.nama_pengajar) + "</strong><br><small class=\"text-muted\">Kode: " + escapeHtml(item.kode_pengajar) + "</small></td>" +
                            '<td><span class="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">' + escapeHtml(item.mata_pelajaran) + "</span></td>" +
                            '<td class="fw-semibold">' + escapeHtml(item.tingkat_kelas) + "</td>" +
                            '<td class="small text-secondary">' + escapeHtml(periode) + "</td>" +
                            '<td class="text-center">' +
                                '<button type="button" class="btn btn-sm btn-outline-danger fw-semibold js-unassign-guru" ' +
                                'data-id="' + Number(item.id_kelas_pengajar) + '" data-label="' + escapeHtml(labelInfo) + '">Hapus</button>' +
                            "</td>" +
                            "</tr>"
                        );
                    }).join("");

                    mainTbody.querySelectorAll(".js-unassign-guru").forEach(function (btn) {
                        btn.addEventListener("click", function () {
                            handleUnassignPengajar(Number(btn.getAttribute("data-id")), btn.getAttribute("data-label"));
                        });
                    });
                }
            }

            if (recentTbody) {
                if (rows.length === 0) {
                    recentTbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-muted">Belum ada penugasan guru yang ditambahkan.</td></tr>';
                } else {
                    recentTbody.innerHTML = rows.slice(0, 15).map(function (item, idx) {
                        const periode = (item.nama_tahun_ajaran || "-") +
                            (item.semester ? (" (" + item.semester.charAt(0).toUpperCase() + item.semester.slice(1) + ")") : "");
                        const labelInfo = item.nama_pengajar + " — " + item.mata_pelajaran + " (" + item.tingkat_kelas + ")";
                        return (
                            "<tr>" +
                            "<td>" + (idx + 1) + "</td>" +
                            "<td><code>" + escapeHtml(item.kode_pengajar) + "</code></td>" +
                            '<td class="fw-semibold">' + escapeHtml(item.nama_pengajar) + "</td>" +
                            "<td>" + escapeHtml(item.tingkat_kelas) + "</td>" +
                            '<td><span class="badge bg-primary-subtle text-primary border border-primary-subtle">' + escapeHtml(item.mata_pelajaran) + "</span></td>" +
                            '<td class="small text-muted">' + escapeHtml(periode) + "</td>" +
                            '<td class="text-center">' +
                                '<button type="button" class="btn btn-sm btn-outline-danger fw-semibold js-unassign-guru" ' +
                                'data-id="' + Number(item.id_kelas_pengajar) + '" data-label="' + escapeHtml(labelInfo) + '">Hapus</button>' +
                            "</td>" +
                            "</tr>"
                        );
                    }).join("");

                    recentTbody.querySelectorAll(".js-unassign-guru").forEach(function (btn) {
                        btn.addEventListener("click", function () {
                            handleUnassignPengajar(Number(btn.getAttribute("data-id")), btn.getAttribute("data-label"));
                        });
                    });
                }
            }
        } catch (err) {
            if (mainTbody) {
                mainTbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-danger">Gagal memuat penugasan: ' + escapeHtml(err.message) + "</td></tr>";
            }
        }
    }

    async function loadAssignDropdowns() {
        const pengajarSelect = document.getElementById("idPengajar");
        const filterPengajarEl = document.getElementById("filterPengajarPenugasan");
        const tahunPenugasanEl = document.getElementById("selectTahunPenugasan");
        const kelasSelectLegacy = document.getElementById("idKelas");

        if (!pengajarSelect && !filterPengajarEl && !kelasSelectLegacy) return;

        const params = new URLSearchParams(window.location.search);
        const idKelasFromUrl = params.get("id_kelas");

        try {
            const [pengajarRes, taRes, kelasRes] = await Promise.all([
                apiRequest(API.pengajarList, { method: "GET" }).catch(function () { return { data: [] }; }),
                apiRequest(API.tahunAjaranList, { method: "GET" }).catch(function () { return { data: [] }; }),
                idKelasFromUrl ? apiRequest(API.kelasList, { method: "GET" }).catch(function () { return { data: [] }; }) : Promise.resolve({ data: [] })
            ]);

            const pengajarRows = pengajarRes.data || [];
            if (pengajarSelect) {
                fillSelect(
                    "idPengajar",
                    pengajarRows,
                    "id_pengajar",
                    function (item) {
                        return item.nama + " (" + item.kode_pengajar + ")";
                    },
                    null
                );
            }

            if (filterPengajarEl) {
                let fpHtml = '<option value="">Semua Pengajar</option>';
                pengajarRows.forEach(function (p) {
                    fpHtml += '<option value="' + Number(p.id_pengajar) + '">' + escapeHtml(p.nama) + "</option>";
                });
                filterPengajarEl.innerHTML = fpHtml;
                filterPengajarEl.addEventListener("change", function () { loadPenugasanGuru(); });
            }

            const filterKelasEl = document.getElementById("filterKelasPenugasan");
            if (filterKelasEl) {
                filterKelasEl.addEventListener("change", function () { loadPenugasanGuru(); });
            }

            const taRows = taRes.data || [];
            if (tahunPenugasanEl && taRows.length > 0) {
                const aktifTa = taRows.find(function (t) { return t.status === "aktif"; }) || taRows[0];
                tahunPenugasanEl.innerHTML = taRows.map(function (t) {
                    const sel = aktifTa && Number(t.id_tahun_ajaran) === Number(aktifTa.id_tahun_ajaran) ? " selected" : "";
                    const lbl = t.nama_tahun_ajaran + (t.status === "aktif" ? " (Aktif)" : "");
                    return '<option value="' + Number(t.id_tahun_ajaran) + '"' + sel + ">" + escapeHtml(lbl) + "</option>";
                }).join("");
            }

            await loadPenugasanGuru();

            // Jika dibuka dari Data Kelas (?id_kelas=...), prapilih Rombel & Mata Pelajaran dari kelas tersebut
            if (idKelasFromUrl && (kelasRes.data || []).length > 0) {
                const matched = (kelasRes.data || []).find(function (k) { return String(k.id_kelas) === String(idKelasFromUrl); });
                if (matched) {
                    const parts = String(matched.nama_kelas || "").split(" - ");
                    const mp = parts[0] ? parts[0].trim() : "";
                    const rk = parts[1] ? parts[1].trim() : matched.nama_kelas;
                    const rombelSel = document.getElementById("selectRombelPenugasan");
                    const mapelSel = document.getElementById("selectMapelPenugasan");
                    if (rombelSel && rk) rombelSel.value = rk;
                    if (mapelSel && mp) mapelSel.value = mp;
                }
            }

            // Pasang Hybrid Search pada kolom pencarian Data Penugasan
            const cariPenugasanInput = document.getElementById("cariPenugasanInput");
            const btnCariPenugasan = document.getElementById("btnCariPenugasan");
            if (cariPenugasanInput && typeof HybridSearch !== "undefined") {
                HybridSearch.attach({
                    inputEl: cariPenugasanInput,
                    datalistId: "suggestPenugasanList",
                    buttonEl: btnCariPenugasan,
                    getType: function () { return "pengajar"; },
                    onSearch: function (kw) { loadPenugasanGuru(kw); }
                });
            } else if (btnCariPenugasan) {
                btnCariPenugasan.addEventListener("click", function () { loadPenugasanGuru(); });
            }
        } catch (error) {
            if (pengajarSelect) {
                pengajarSelect.innerHTML = '<option value="">Gagal memuat pengajar</option>';
            }
        }
    }

    // ---------- Jalankan loader ----------
    window.adminRefreshKelasList = loadKelasList;
    loadKelasList();
    loadPengajarList();
    loadSiswaList();
    loadAssignDropdowns();

    // ---------- Buat kelas ----------
    const createKelasForm = document.getElementById("createKelasForm");

    if (createKelasForm) {
        createKelasForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            hideMessage("kelasMessage");

            const namaKelas = document.getElementById("namaKelas").value.trim();
            const btn = document.getElementById("createKelasButton");

            if (!namaKelas || namaKelas.length < 2) {
                showMessage(
                    "kelasMessage",
                    "Nama kelas wajib diisi (minimal 2 karakter).",
                    "error"
                );
                return;
            }

            setButtonLoading(btn, true, "Simpan Kelas");

            try {
                const result = await apiRequest(API.kelasCreate, {
                    method: "POST",
                                        body: {
                        nama_kelas: namaKelas,
                        id_tahun_ajaran: document.getElementById("kelasTahunAjaran").value
                            ? parseInt(document.getElementById("kelasTahunAjaran").value, 10)
                            : null,
                        semester: document.getElementById("kelasSemester").value || null
                    }
                });

                showMessage(
                    "kelasMessage",
                    result.message || "Kelas berhasil ditambahkan.",
                    "success"
                );

                createKelasForm.reset();
                loadKelasList();

            } catch (error) {
                showMessage(
                    "kelasMessage",
                    error.message || "Gagal menambahkan kelas.",
                    "error"
                );
            } finally {
                setButtonLoading(btn, false, "Simpan Kelas");
            }
        });
    }

    // ---------- Buat pengajar ----------
    const createPengajarForm =
        document.getElementById("createPengajarForm");

    if (createPengajarForm) {
        createPengajarForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            hideMessage("pengajarMessage");

            const kode = document.getElementById("kodePengajar").value.trim();
            const nama = document.getElementById("namaPengajar").value.trim();
            const email = document.getElementById("emailPengajar").value.trim();
            const password = document.getElementById("passwordPengajar").value;
            const btn = document.getElementById("createPengajarButton");

            if (!kode || !nama || !email || !password) {
                showMessage(
                    "pengajarMessage",
                    "Semua kolom wajib diisi.",
                    "error"
                );
                return;
            }

            if (email.length > 255 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMessage(
                    "pengajarMessage",
                    "Format email tidak valid.",
                    "error"
                );
                return;
            }

            if (password.length < 4) {
                showMessage(
                    "pengajarMessage",
                    "Password minimal 4 karakter.",
                    "error"
                );
                return;
            }

            setButtonLoading(btn, true, "Simpan Pengajar");

            try {
                const result = await apiRequest(API.pengajarCreate, {
                    method: "POST",
                    body: {
                        kode_pengajar: kode,
                        nama: nama,
                        email: email,
                        password: password
                    }
                });

                showMessage(
                    "pengajarMessage",
                    result.message || "Pengajar berhasil ditambahkan.",
                    "success"
                );

                createPengajarForm.reset();
                loadPengajarList();

            } catch (error) {
                showMessage(
                    "pengajarMessage",
                    error.message || "Gagal menambahkan pengajar.",
                    "error"
                );
            } finally {
                setButtonLoading(btn, false, "Simpan Pengajar");
                document.getElementById("passwordPengajar").value = "";
            }
        });
    }

    // ---------- Buat siswa ----------
    const createSiswaForm = document.getElementById("createSiswaForm");

    if (createSiswaForm) {
        createSiswaForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            hideMessage("siswaMessage");

            const kode = document.getElementById("kodeSiswa").value.trim();
            const nama = document.getElementById("namaSiswa").value.trim();
            const email = document.getElementById("emailSiswa").value.trim();
            const password = document.getElementById("passwordSiswa").value;
            const btn = document.getElementById("createSiswaButton");

            if (!kode || !nama || !email || !password) {
                showMessage(
                    "siswaMessage",
                    "Semua kolom wajib diisi.",
                    "error"
                );
                return;
            }

            if (email.length > 255 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMessage(
                    "siswaMessage",
                    "Format email tidak valid.",
                    "error"
                );
                return;
            }

            if (password.length < 4) {
                showMessage(
                    "siswaMessage",
                    "Password minimal 4 karakter.",
                    "error"
                );
                return;
            }

            setButtonLoading(btn, true, "Simpan Siswa");

            try {
                const result = await apiRequest(API.siswaCreate, {
                    method: "POST",
                    body: {
                        kode_siswa: kode,
                        nama: nama,
                        email: email,
                        password: password
                    }
                });

                showMessage(
                    "siswaMessage",
                    result.message || "Siswa berhasil ditambahkan.",
                    "success"
                );

                createSiswaForm.reset();
                loadSiswaList();

            } catch (error) {
                showMessage(
                    "siswaMessage",
                    error.message || "Gagal menambahkan siswa.",
                    "error"
                );
            } finally {
                setButtonLoading(btn, false, "Simpan Siswa");
                document.getElementById("passwordSiswa").value = "";
            }
        });
    }

    // ---------- Assign pengajar (Pilih Kelas & Mata Pelajaran Terpisah) ----------
    const assignPengajarForm =
        document.getElementById("assignPengajarForm");

    if (assignPengajarForm) {
        assignPengajarForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            hideMessage("assignPengajarMessage");

            const pengajarEl = document.getElementById("idPengajar");
            const rombelEl = document.getElementById("selectRombelPenugasan");
            const mapelEl = document.getElementById("selectMapelPenugasan");
            const tahunEl = document.getElementById("selectTahunPenugasan");
            const semEl = document.getElementById("selectSemesterPenugasan");
            const legacyKelasEl = document.getElementById("idKelas");

            const idPengajar = pengajarEl ? parseInt(pengajarEl.value, 10) : 0;
            const tingkatKelas = rombelEl ? rombelEl.value.trim() : "";
            const mataPelajaran = mapelEl ? mapelEl.value.trim() : "";
            const idTahunAjaran = tahunEl && tahunEl.value ? parseInt(tahunEl.value, 10) : null;
            const semester = semEl && semEl.value ? semEl.value : "ganjil";
            const legacyIdKelas = legacyKelasEl ? parseInt(legacyKelasEl.value, 10) : 0;

            const btn = document.getElementById("assignPengajarButton");

            if (!idPengajar || idPengajar < 1) {
                showMessage("assignPengajarMessage", "Silakan pilih pengajar terlebih dahulu.", "error");
                return;
            }

            if (rombelEl && mapelEl) {
                if (!tingkatKelas) {
                    showMessage("assignPengajarMessage", "Silakan pilih Kelas (Rombel) terlebih dahulu.", "error");
                    return;
                }
                if (!mataPelajaran) {
                    showMessage("assignPengajarMessage", "Silakan pilih Mata Pelajaran secara terpisah.", "error");
                    return;
                }
            } else if (!legacyIdKelas || legacyIdKelas < 1) {
                showMessage("assignPengajarMessage", "Silakan pilih kelas.", "error");
                return;
            }

            const payload = (rombelEl && mapelEl)
                ? {
                    id_pengajar: idPengajar,
                    tingkat_kelas: tingkatKelas,
                    mata_pelajaran: mataPelajaran,
                    id_tahun_ajaran: idTahunAjaran,
                    semester: semester
                }
                : {
                    id_pengajar: idPengajar,
                    id_kelas: legacyIdKelas
                };

            setButtonLoading(btn, true, "+ Simpan Penugasan Guru");

            try {
                const result = await apiRequest(API.pengajarAssign, {
                    method: "POST",
                    body: payload
                });

                showMessage(
                    "assignPengajarMessage",
                    result.message || "Penugasan guru ke kelas dan mata pelajaran berhasil disimpan.",
                    "success"
                );

                if (mapelEl) mapelEl.value = "";
                await loadPenugasanGuru();
            } catch (error) {
                showMessage(
                    "assignPengajarMessage",
                    error.message || "Gagal menyimpan penugasan guru.",
                    "error"
                );
            } finally {
                setButtonLoading(btn, false, "+ Simpan Penugasan Guru");
            }
        });
    }

    // ---------- Assign siswa ----------
    const assignSiswaForm = document.getElementById("assignSiswaForm");

    if (assignSiswaForm) {
        assignSiswaForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            hideMessage("assignSiswaMessage");

            const idKelas = parseInt(
                document.getElementById("idKelas").value,
                10
            );

            const idSiswa = parseInt(
                document.getElementById("idSiswa").value,
                10
            );

            const btn = document.getElementById("assignSiswaButton");

            if (!idKelas || idKelas < 1) {
                showMessage(
                    "assignSiswaMessage",
                    "Silakan pilih kelas.",
                    "error"
                );
                return;
            }

            if (!idSiswa || idSiswa < 1) {
                showMessage(
                    "assignSiswaMessage",
                    "Silakan pilih siswa.",
                    "error"
                );
                return;
            }

            setButtonLoading(btn, true, "Assign Siswa");

            try {
                const result = await apiRequest(API.siswaAssign, {
                    method: "POST",
                    body: {
                        id_kelas: idKelas,
                        id_siswa: idSiswa
                    }
                });

                showMessage(
                    "assignSiswaMessage",
                    result.message || "Siswa berhasil dimasukkan ke kelas.",
                    "success"
                );

                document.getElementById("idSiswa").value = "";

            } catch (error) {
                showMessage(
                    "assignSiswaMessage",
                    error.message || "Gagal assign siswa.",
                    "error"
                );
            } finally {
                setButtonLoading(btn, false, "Assign Siswa");
            }
        });
    }

    // ---------- Atur Anggota Kelas Spesifik (Data Kelas -> Atur Anggota) ----------
    (function initKelasMembersView() {
        const params = new URLSearchParams(window.location.search);
        const idKelas = Number(params.get("id_kelas") || 0);
        if (idKelas > 0 && window.location.pathname.endsWith("anggota-kelas.html")) {
            window.location.replace("kelas-anggota.html?id_kelas=" + encodeURIComponent(idKelas));
            return;
        }
        if (!idKelas || !window.location.pathname.endsWith("kelas-anggota.html")) return;

        const panel = document.getElementById("kelasMembersPanel");
        if (!panel) return;

        function showKmAlert(msg, ok) {
            const el = document.getElementById("kmAlert");
            if (!el) return;
            el.className = "alert " + (ok ? "alert-success" : "alert-danger");
            el.textContent = msg;
        }

        async function loadMembers() {
            try {
                const res = await apiRequest("../../backend/api/admin/kelas/members.php?id_kelas=" + encodeURIComponent(idKelas), { method: "GET" });
                const d = res.data || {};
                const k = d.kelas || {};
                document.getElementById("kmTitle").textContent = "Atur Anggota: " + (k.nama_kelas || ("Kelas #" + idKelas));
                document.getElementById("kmSubtitle").textContent = "Mata Pelajaran: " + (k.mata_pelajaran || "-") + " • Jenjang: " + (k.tingkat_kelas || "-");

                const selP = document.getElementById("kmSelectPengajar");
                selP.innerHTML = '<option value="">-- Pilih Pengajar --</option>' +
                    (d.available_pengajar || []).map(function (p) { return '<option value="' + p.id_pengajar + '">' + escapeHtml(p.kode_pengajar + ' - ' + p.nama) + '</option>'; }).join("");

                const selS = document.getElementById("kmSelectSiswa");
                selS.innerHTML = '<option value="">-- Pilih Siswa --</option>' +
                    (d.available_siswa || []).map(function (s) { return '<option value="' + s.id_siswa + '">' + escapeHtml(s.kode_siswa + ' - ' + s.nama) + '</option>'; }).join("");

                const listP = d.pengajar || [];
                document.getElementById("kmListPengajar").innerHTML = listP.length
                    ? '<ul class="list-group list-group-flush">' + listP.map(function (p) {
                        return '<li class="list-group-item d-flex justify-content-between align-items-center px-0"><span><strong>' + escapeHtml(p.kode_pengajar) + '</strong> - ' + escapeHtml(p.nama) + '</span><button type="button" class="btn btn-outline-danger btn-sm km-rem-p" data-id="' + p.id_pengajar + '">Keluarkan</button></li>';
                    }).join("") + '</ul>'
                    : '<div class="alert alert-light border mb-0">Belum ada pengajar yang ditugaskan pada mata pelajaran/kelas ini.</div>';

                const listS = d.siswa || [];
                document.getElementById("kmListSiswa").innerHTML = listS.length
                    ? '<ul class="list-group list-group-flush">' + listS.map(function (s) {
                        return '<li class="list-group-item d-flex justify-content-between align-items-center px-0"><span><strong>' + escapeHtml(s.kode_siswa) + '</strong> - ' + escapeHtml(s.nama) + '</span><button type="button" class="btn btn-outline-danger btn-sm km-rem-s" data-id="' + s.id_siswa + '">Keluarkan</button></li>';
                    }).join("") + '</ul>'
                    : '<div class="alert alert-light border mb-0">Belum ada siswa yang terdaftar di dalam kelas ini.</div>';
            } catch (err) {
                showKmAlert(err.message || "Gagal memuat anggota kelas.", false);
            }
        }

        async function postMemberAction(payload) {
            try {
                const res = await apiRequest("../../backend/api/admin/kelas/members.php", { method: "POST", body: payload });
                showKmAlert(res.message || "Berhasil diperbarui.", true);
                await loadMembers();
            } catch (err) {
                showKmAlert(err.message || "Gagal memperbarui anggota.", false);
            }
        }

        panel.addEventListener("click", function (ev) {
            if (ev.target.id === "kmBtnAddPengajar") {
                const pid = Number(document.getElementById("kmSelectPengajar").value || 0);
                if (pid > 0) postMemberAction({ action: "add_pengajar", id_kelas: idKelas, id_pengajar: pid });
            } else if (ev.target.id === "kmBtnAddSiswa") {
                const sid = Number(document.getElementById("kmSelectSiswa").value || 0);
                if (sid > 0) postMemberAction({ action: "add_siswa", id_kelas: idKelas, id_siswa: sid });
            } else if (ev.target.classList.contains("km-rem-p")) {
                postMemberAction({ action: "remove_pengajar", id_kelas: idKelas, id_pengajar: Number(ev.target.dataset.id) });
            } else if (ev.target.classList.contains("km-rem-s")) {
                postMemberAction({ action: "remove_siswa", id_kelas: idKelas, id_siswa: Number(ev.target.dataset.id) });
            }
        });

        loadMembers();
    })();

})();
