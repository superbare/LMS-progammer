/*
================================================================================
LOKASI FILE : frontend/assets/js/siswa-common.js
GUNA FILE   : Helper bersama halaman siswa.
              - Proteksi role siswa, sinkronisasi profil asli di sidebar & topbar,
                topbar tahun ajaran aktif & notifikasi aktivitas nyata, logout.
              - Util pesan, escape HTML, format waktu ID, status badges.
================================================================================
*/

const SiswaCommon = (function () {
    "use strict";

    function applyUserProfileToChrome(user) {
        if (!user) return;
        const nama = user.nama || "-";
        const email = user.email || "Email belum diatur";

        const welcomeEl = document.getElementById("welcomeText");
        if (welcomeEl) welcomeEl.textContent = nama;

        const sidebarEmailEl = document.getElementById("sidebarUserEmail");
        if (sidebarEmailEl) sidebarEmailEl.textContent = email;

        const topbarNameEl = document.getElementById("topbarUserName");
        if (topbarNameEl) topbarNameEl.textContent = nama;

        const topbarEmailEl = document.getElementById("topbarUserEmail");
        if (topbarEmailEl) topbarEmailEl.textContent = email;

        if (typeof window.applyLmsAvatarUI === "function" && Object.prototype.hasOwnProperty.call(user, "foto_profil")) {
            window.applyLmsAvatarUI(user.foto_profil || null);
        }
    }

    async function hydrateUserAndNotifications(cachedUser) {
        if (typeof apiRequest !== "function") return;

        // 1. Sinkronkan profil asli dari session PHP database (id, nama, email, kode, role, foto_profil)
        try {
            const res = await apiRequest("../../backend/api/profil/get.php", { method: "GET" });
            if (res && res.data) {
                if (res.data.role && res.data.role !== "siswa") {
                    logout();
                    return;
                }
                const updated = {
                    ...cachedUser,
                    id: res.data.id || cachedUser.id,
                    role: "siswa",
                    nama: res.data.nama || cachedUser.nama,
                    email: res.data.email || null,
                    kode: res.data.kode || cachedUser.kode || null,
                    foto_profil: res.data.foto_profil || null
                };
                try {
                    const serialized = JSON.stringify(updated);
                    sessionStorage.setItem("lms_user", serialized);
                    localStorage.setItem("lms_user", serialized);
                } catch (e) {
                    // abaikan error kuota storage
                }
                applyUserProfileToChrome(updated);
            }
        } catch (err) {
            // ditangani apiRequest jika 401
        }

        // 2. Tahun Ajaran Aktif di Topbar
        const topbarTaEl = document.getElementById("topbarTahunAjaran");
        if (topbarTaEl) {
            try {
                const taRes = await apiRequest("../../backend/api/tahun_ajaran/list.php", { method: "GET" });
                const list = taRes.data || [];
                const aktif = list.find(function (t) { return t.status === "aktif"; }) || list[0];
                if (aktif) {
                    topbarTaEl.textContent = "Tahun Ajaran " + aktif.nama_tahun_ajaran;
                }
            } catch (e) {
                // abaikan
            }
        }

        // 3. Notifikasi Dinamis (Tugas terbuka belum dikumpulkan + Kuis tersedia)
        const notifContainer = document.getElementById("notifListContainer");
        const notifBadge = document.getElementById("notifBadgeCount");
        if (notifContainer) {
            try {
                const [tugasRes, kuisRes] = await Promise.all([
                    apiRequest("../../backend/api/siswa/tugas/list.php", { method: "GET" }).catch(function () { return { data: [] }; }),
                    apiRequest("../../backend/api/kuis/tersedia.php", { method: "GET" }).catch(function () { return { data: [] }; })
                ]);

                const nowMs = Date.now();
                const items = [];

                (tugasRes.data || []).forEach(function (t) {
                    if (!t.sudah_mengumpulkan && t.status_tugas === "terbuka") {
                        const dlMs = t.deadline ? new Date(String(t.deadline).replace(" ", "T")).getTime() : 0;
                        if (!dlMs || dlMs >= nowMs) {
                            items.push({
                                title: "Tugas: " + t.judul,
                                sub: (t.nama_kelas || "-") + " • Deadline " + formatWaktuPendek(t.deadline),
                                href: "tugas-detail.html?id_tugas=" + encodeURIComponent(t.id_tugas) + "&id_kelas=" + encodeURIComponent(t.id_kelas)
                            });
                        }
                    }
                });

                (kuisRes.data || []).forEach(function (q) {
                    if (q.ketersediaan === "dibuka" && (q.status_pengerjaan === "belum_dikerjakan" || q.status_pengerjaan === "sedang_dikerjakan")) {
                        items.push({
                            title: "Kuis Tersedia: " + q.judul,
                            sub: (q.nama_kelas || "-") + " • " + q.durasi_menit + " Menit",
                            href: "kuis-detail.html?id_kuis=" + encodeURIComponent(q.id_kuis) + "&id_kelas=" + encodeURIComponent(q.id_kelas)
                        });
                    }
                });

                if (notifBadge) {
                    notifBadge.textContent = items.length + " Baru";
                }

                if (items.length === 0) {
                    notifContainer.innerHTML = '<span class="dropdown-item-text py-2 px-3 small text-muted d-block">Tidak ada tanggungan baru saat ini.</span>';
                } else {
                    notifContainer.innerHTML = items.slice(0, 5).map(function (it) {
                        return (
                            '<a class="dropdown-item py-2 px-3 d-flex flex-column text-wrap border-bottom" href="' + it.href + '">' +
                            '<span class="fw-semibold small text-dark">' + escapeHtml(it.title) + "</span>" +
                            '<span class="text-muted" style="font-size: 0.75rem;">' + escapeHtml(it.sub) + "</span>" +
                            "</a>"
                        );
                    }).join("");
                }
            } catch (e) {
                notifContainer.innerHTML = '<span class="dropdown-item-text py-2 px-3 small text-muted d-block">Gagal memuat notifikasi.</span>';
            }
        }
    }

    function initPage() {
        const user = requireAuth("siswa");
        if (!user) return null;

        applyUserProfileToChrome(user);

        const logoutBtn = document.getElementById("logoutButton");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", function () {
                logout();
            });
        }

        hydrateUserAndNotifications(user);
        return user;
    }

    function showMessage(elementId, text, type) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.hidden = false;
        el.classList.remove("d-none", "alert-success", "alert-danger");
        el.textContent = text;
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

    function formatWaktuPendek(value) {
        if (!value) return "-";
        const date = new Date(String(value).replace(" ", "T"));
        if (isNaN(date.getTime())) return String(value);
        return date.toLocaleString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function formatTanggalSaja(value) {
        if (!value) return "-";
        const date = new Date(String(value).replace(" ", "T"));
        if (isNaN(date.getTime())) return String(value);
        return date.toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    /**
     * Memisahkan dropdown Tahun Ajaran & Mata Pelajaran secara sinkron:
     * memilih Tahun Ajaran otomatis menyaring daftar Mata Pelajaran pada periode tsb.
     */
    async function bindTahunAjaranAndMapelFilter(options) {
        const opts = options || {};
        const taSelect = opts.taSelect || null;
        const mapelSelect = opts.mapelSelect || null;
        const syncUrl = Boolean(opts.syncUrl);
        const onFilterChange = typeof opts.onFilterChange === "function" ? opts.onFilterChange : function () {};

        const params = new URLSearchParams(window.location.search);
        const urlKelasId = params.get("id_kelas") || "";

        let tahunList = [];
        let kelasCache = [];

        try {
            const [taRes, kelasRes] = await Promise.all([
                apiRequest("../../backend/api/tahun_ajaran/list.php", { method: "GET" }).catch(function () { return { data: [] }; }),
                apiRequest("../../backend/api/siswa/kelas/list.php", { method: "GET" }).catch(function () { return { data: [] }; })
            ]);
            tahunList = taRes.data || [];
            kelasCache = kelasRes.data || [];
        } catch (e) {
            tahunList = [];
            kelasCache = [];
        }

        let initialTaId = "";
        if (urlKelasId) {
            const matchedKelas = kelasCache.find(function (k) { return String(k.id_kelas) === String(urlKelasId); });
            if (matchedKelas && matchedKelas.id_tahun_ajaran) {
                initialTaId = String(matchedKelas.id_tahun_ajaran);
            }
        }
        if (!initialTaId) {
            const aktifTa = tahunList.find(function (t) { return t.status === "aktif"; });
            if (aktifTa && aktifTa.id_tahun_ajaran) {
                initialTaId = String(aktifTa.id_tahun_ajaran);
            }
        }

        if (taSelect) {
            let taHtml = '<option value="">Semua Tahun Ajaran</option>';
            tahunList
                .slice()
                .sort(function (a, b) { return String(b.nama_tahun_ajaran).localeCompare(String(a.nama_tahun_ajaran)); })
                .forEach(function (t) {
                    const label = t.nama_tahun_ajaran + (t.status === "aktif" ? " (Aktif)" : "");
                    const selected = initialTaId && String(t.id_tahun_ajaran) === initialTaId ? " selected" : "";
                    taHtml +=
                        '<option value="' + escapeHtml(t.id_tahun_ajaran) + '"' + selected + ">" +
                        escapeHtml(label) +
                        "</option>";
                });
            taSelect.innerHTML = taHtml;
        }

        function getFilteredClasses() {
            const selectedTa = taSelect ? (taSelect.value || "") : "";
            if (!selectedTa) return kelasCache;
            return kelasCache.filter(function (k) { return String(k.id_tahun_ajaran) === String(selectedTa); });
        }

        function buildState() {
            const selectedTa = taSelect ? (taSelect.value || "") : "";
            const taObj = tahunList.find(function (t) { return String(t.id_tahun_ajaran) === String(selectedTa); }) || null;
            const filteredClasses = getFilteredClasses();
            const allowedKelasIds = selectedTa
                ? new Set(filteredClasses.map(function (k) { return String(k.id_kelas); }))
                : null;
            const idKelas = mapelSelect ? (mapelSelect.value || "") : "";

            return {
                idTahunAjaran: selectedTa,
                namaTahunAjaran: taObj ? taObj.nama_tahun_ajaran : "",
                idKelas: idKelas,
                kelasCache: kelasCache,
                filteredClasses: filteredClasses,
                allowedKelasIds: allowedKelasIds
            };
        }

        function populateMapelOptions(preferredKelasId) {
            if (!mapelSelect) return;
            const selectedTa = taSelect ? (taSelect.value || "") : "";
            const filtered = getFilteredClasses();

            let html = '<option value="">Semua Mata Pelajaran</option>';
            let foundPreferred = false;

            filtered.forEach(function (k) {
                const isSelected = preferredKelasId && String(k.id_kelas) === String(preferredKelasId);
                if (isSelected) foundPreferred = true;
                const semLabel = k.semester ? (" • Sem " + k.semester.charAt(0).toUpperCase() + k.semester.slice(1)) : "";
                const label = selectedTa
                    ? (k.nama_kelas + semLabel)
                    : (k.nama_kelas + (k.nama_tahun_ajaran ? (" (" + k.nama_tahun_ajaran + ")") : ""));
                html +=
                    '<option value="' + escapeHtml(k.id_kelas) + '"' + (isSelected ? " selected" : "") + ">" +
                    escapeHtml(label) +
                    "</option>";
            });

            mapelSelect.innerHTML = html;
            if (!foundPreferred) {
                mapelSelect.value = "";
            }
        }

        function syncUrlParam(idKelas) {
            if (!syncUrl) return;
            const nextUrl = new URL(window.location.href);
            if (idKelas) {
                nextUrl.searchParams.set("id_kelas", idKelas);
            } else {
                nextUrl.searchParams.delete("id_kelas");
            }
            window.history.replaceState(null, "", nextUrl);
        }

        populateMapelOptions(urlKelasId);

        if (taSelect) {
            taSelect.addEventListener("change", function () {
                populateMapelOptions("");
                const state = buildState();
                syncUrlParam(state.idKelas);
                onFilterChange(state);
            });
        }

        if (mapelSelect) {
            mapelSelect.addEventListener("change", function () {
                const state = buildState();
                syncUrlParam(state.idKelas);
                onFilterChange(state);
            });
        }

        const initialState = buildState();
        onFilterChange(initialState);
        return initialState;
    }

    return {
        initPage: initPage,
        applyUserProfileToChrome: applyUserProfileToChrome,
        bindTahunAjaranAndMapelFilter: bindTahunAjaranAndMapelFilter,
        showMessage: showMessage,
        hideMessage: hideMessage,
        setButtonLoading: setButtonLoading,
        escapeHtml: escapeHtml,
        formatWaktuPendek: formatWaktuPendek,
        formatTanggalSaja: formatTanggalSaja
    };
})();
