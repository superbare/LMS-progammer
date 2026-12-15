/*
================================================================================
LOKASI FILE : frontend/assets/js/ui-common.js
GUNA FILE   : Handler UI murni (tanpa mengubah logika API PM) untuk komponen
              sidebar mobile drawer, modal logout, toggle form admin, dan
              interaksi tampilan siswa setelah pembersihan script inline.
================================================================================
*/

(function () {
    "use strict";

    // 1. Sidebar Toggle Lintas Device (Desktop Collapse + Mobile Drawer)
    var menuToggle = document.getElementById("menuToggle");
    var appSidebar = document.getElementById("appSidebar");
    if (menuToggle && appSidebar && !menuToggle.dataset.lmsSidebarInit) {
        menuToggle.dataset.lmsSidebarInit = "1";
        var SIDEBAR_STORAGE_KEY = "lms_sidebar_collapsed";
        var isMobileView = function () {
            return window.innerWidth <= 991.98;
        };

        var backdrop = document.getElementById("sidebarBackdrop") ||
            document.getElementById("sidebarOverlay") ||
            document.querySelector(".lms-sidebar-global-backdrop");
        if (!backdrop) {
            backdrop = document.createElement("div");
            backdrop.className = "lms-sidebar-global-backdrop";
            document.body.appendChild(backdrop);
        }

        var syncSidebarAria = function () {
            if (isMobileView()) {
                var openNow = appSidebar.classList.contains("open");
                menuToggle.setAttribute("aria-expanded", openNow ? "true" : "false");
                menuToggle.setAttribute("title", openNow ? "Tutup Sidebar" : "Buka Sidebar");
            } else {
                var collapsed = document.body.classList.contains("lms-sidebar-collapsed");
                menuToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
                menuToggle.setAttribute("title", collapsed ? "Buka Sidebar" : "Tutup Sidebar");
            }
        };

        var closeMobileSidebar = function () {
            appSidebar.classList.remove("open");
            document.body.classList.remove("lms-sidebar-open");
            backdrop.classList.remove("show");
            syncSidebarAria();
        };

        // Pulihkan preferensi buka/tutup sidebar desktop
        try {
            if (!isMobileView() && localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1") {
                document.body.classList.add("lms-sidebar-collapsed");
            }
        } catch (e) {}
        syncSidebarAria();

        menuToggle.addEventListener("click", function (ev) {
            ev.preventDefault();
            if (isMobileView()) {
                var willOpen = !appSidebar.classList.contains("open");
                appSidebar.classList.toggle("open", willOpen);
                document.body.classList.toggle("lms-sidebar-open", willOpen);
                backdrop.classList.toggle("show", willOpen);
            } else {
                var willCollapse = !document.body.classList.contains("lms-sidebar-collapsed");
                document.body.classList.toggle("lms-sidebar-collapsed", willCollapse);
                try {
                    localStorage.setItem(SIDEBAR_STORAGE_KEY, willCollapse ? "1" : "0");
                } catch (e) {}
            }
            syncSidebarAria();
        });

        backdrop.addEventListener("click", closeMobileSidebar);

        appSidebar.querySelectorAll(".lms-sidebar-link").forEach(function (link) {
            link.addEventListener("click", function () {
                if (isMobileView()) closeMobileSidebar();
            });
        });

        document.addEventListener("keydown", function (ev) {
            if (ev.key === "Escape" && isMobileView() && appSidebar.classList.contains("open")) {
                closeMobileSidebar();
            }
        });

        window.addEventListener("resize", function () {
            if (!isMobileView()) {
                closeMobileSidebar();
                try {
                    if (localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1") {
                        document.body.classList.add("lms-sidebar-collapsed");
                    }
                } catch (e) {}
            }
            syncSidebarAria();
        });
    }

    // 2. Modal Konfirmasi Logout (Custom Backdrop & Bootstrap Modal)
    var openLogoutModal = document.getElementById("openLogoutModal");
    var logoutModalBackdrop = document.getElementById("logoutModalBackdrop");
    var btnBatalLogout = document.getElementById("btnBatalLogout");
    var btnKonfirmasiLogout = document.getElementById("btnKonfirmasiLogout");
    var realLogoutBtn = document.getElementById("logoutButton");

    if (openLogoutModal && logoutModalBackdrop) {
        openLogoutModal.addEventListener("click", function () {
            logoutModalBackdrop.classList.add("show");
        });
    }

    var topbarLogoutTrigger = document.getElementById("topbarLogoutTrigger");
    if (topbarLogoutTrigger && openLogoutModal) {
        topbarLogoutTrigger.addEventListener("click", function () {
            openLogoutModal.click();
        });
    }

    if (btnBatalLogout && logoutModalBackdrop) {
        btnBatalLogout.addEventListener("click", function () {
            logoutModalBackdrop.classList.remove("show");
        });
    }

    if (btnKonfirmasiLogout) {
        btnKonfirmasiLogout.addEventListener("click", function () {
            if (typeof window.logout === "function") {
                window.logout();
            } else if (realLogoutBtn) {
                realLogoutBtn.click();
            }
        });
    }

    // 3. Tanggal & Jam Real-Time (#currentDateText, #currentTimeText)
    var currentDateEl = document.getElementById("currentDateText");
    var currentTimeEl = document.getElementById("currentTimeText");
    if (currentDateEl || currentTimeEl) {
        function updateClockDisplay() {
            var now = new Date();
            if (currentDateEl) {
                currentDateEl.textContent = now.toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                });
            }
            if (currentTimeEl) {
                var hh = String(now.getHours()).padStart(2, "0");
                var mm = String(now.getMinutes()).padStart(2, "0");
                var ss = String(now.getSeconds()).padStart(2, "0");
                currentTimeEl.textContent = hh + ":" + mm + ":" + ss + " WIB";
            }
        }
        updateClockDisplay();
        if (currentTimeEl) {
            setInterval(updateClockDisplay, 1000);
        }
    }

    // 3b. Tombol Kembali Riwayat (.js-history-back) & Toggle Password Eye
    document.querySelectorAll(".js-history-back").forEach(function (btn) {
        btn.addEventListener("click", function () {
            window.history.back();
        });
    });

    document.querySelectorAll(".lms-password-toggle-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var targetId = btn.getAttribute("data-target");
            var input = targetId ? document.getElementById(targetId) : null;
            if (input) {
                input.type = input.type === "password" ? "text" : "password";
            }
        });
    });

    // 4. Toggle Form Admin: Kelas & Pengguna
    function bindViewToggle(openBtnId, closeBtnId, listViewId, formViewId) {
        var openBtn = document.getElementById(openBtnId);
        var closeBtn = document.getElementById(closeBtnId);
        var listView = document.getElementById(listViewId);
        var formView = document.getElementById(formViewId);

        if (openBtn && listView && formView) {
            openBtn.addEventListener("click", function () {
                listView.classList.add("d-none");
                formView.classList.remove("d-none");
            });
        }
        if (closeBtn && listView && formView) {
            closeBtn.addEventListener("click", function () {
                formView.classList.add("d-none");
                listView.classList.remove("d-none");
            });
        }
    }

    bindViewToggle("btnBukaTambahKelas", "btnBatalTambahKelas", "viewDataKelas", "viewTambahKelas");
    bindViewToggle("btnBukaTambahPengguna", "btnBatalTambahPengguna", "viewDataPengguna", "viewTambahPengguna");
    bindViewToggle("btnBukaTambahPenugasan", "btnBatalPenugasan", "viewDataPenugasan", "viewTambahPenugasan");

    // Jika anggota-kelas.html dibuka dengan ?id_kelas=..., langsung tampilkan form penugasan
    var viewDataPenugasan = document.getElementById("viewDataPenugasan");
    var viewTambahPenugasan = document.getElementById("viewTambahPenugasan");
    if (viewDataPenugasan && viewTambahPenugasan && window.location.search.indexOf("id_kelas=") !== -1) {
        viewDataPenugasan.classList.add("d-none");
        viewTambahPenugasan.classList.remove("d-none");
    }

    // 4b. Pengajar: Tab Switcher pada Kelola Soal (kuis-soal.html)
    var tabSoalManualBtn = document.getElementById("tabSoalManualBtn");
    var tabSoalImportBtn = document.getElementById("tabSoalImportBtn");
    var panelSoalManual = document.getElementById("panelSoalManual");
    var panelSoalImport = document.getElementById("panelSoalImport");

    if (tabSoalManualBtn && tabSoalImportBtn && panelSoalManual && panelSoalImport) {
        tabSoalManualBtn.addEventListener("click", function () {
            tabSoalManualBtn.classList.remove("btn-outline-secondary");
            tabSoalManualBtn.classList.add("btn-primary");
            tabSoalImportBtn.classList.remove("btn-primary");
            tabSoalImportBtn.classList.add("btn-outline-secondary");
            panelSoalManual.classList.remove("d-none");
            panelSoalImport.classList.add("d-none");
        });

        tabSoalImportBtn.addEventListener("click", function () {
            tabSoalImportBtn.classList.remove("btn-outline-secondary");
            tabSoalImportBtn.classList.add("btn-primary");
            tabSoalManualBtn.classList.remove("btn-primary");
            tabSoalManualBtn.classList.add("btn-outline-secondary");
            panelSoalImport.classList.remove("d-none");
            panelSoalManual.classList.add("d-none");
        });
    }

    // 4c. Admin Pengguna: Batal Form, Switch Role Pengajar/Siswa & Tab Tabel
    var btnBatalPenggunaList = document.querySelectorAll(".btnBatalPengguna");
    var viewDataPengguna = document.getElementById("viewDataPengguna");
    var viewTambahPengguna = document.getElementById("viewTambahPengguna");
    if (btnBatalPenggunaList.length > 0 && viewDataPengguna && viewTambahPengguna) {
        btnBatalPenggunaList.forEach(function (btn) {
            btn.addEventListener("click", function () {
                viewTambahPengguna.classList.add("d-none");
                viewDataPengguna.classList.remove("d-none");
            });
        });
    }

    var pilihRoleTambah = document.getElementById("pilihRoleTambah");
    var createPengajarForm = document.getElementById("createPengajarForm");
    var createSiswaForm = document.getElementById("createSiswaForm");
    if (pilihRoleTambah && createPengajarForm && createSiswaForm) {
        pilihRoleTambah.addEventListener("change", function () {
            if (pilihRoleTambah.value === "siswa") {
                createPengajarForm.classList.add("d-none");
                createSiswaForm.classList.remove("d-none");
            } else {
                createSiswaForm.classList.add("d-none");
                createPengajarForm.classList.remove("d-none");
            }
        });
    }

    var tabPenggunaSemua = document.getElementById("tabPenggunaSemua");
    var tabPenggunaSiswa = document.getElementById("tabPenggunaSiswa");
    var tabPenggunaPengajar = document.getElementById("tabPenggunaPengajar");
    var sectionTabelSiswa = document.getElementById("sectionTabelSiswa");
    var sectionTabelPengajar = document.getElementById("sectionTabelPengajar");
    if (tabPenggunaSemua && tabPenggunaSiswa && tabPenggunaPengajar && sectionTabelSiswa && sectionTabelPengajar) {
        var tabPenggunaRecovery = document.getElementById("tabPenggunaRecovery");
        function setPenggunaTab(activeBtn, showSiswa, showPengajar) {
            [tabPenggunaSemua, tabPenggunaSiswa, tabPenggunaPengajar].forEach(function (b) {
                b.classList.remove("btn-primary");
                b.classList.add("btn-outline-secondary");
            });
            if (tabPenggunaRecovery) {
                tabPenggunaRecovery.classList.remove("btn-warning", "text-dark", "shadow-sm");
                tabPenggunaRecovery.classList.add("btn-outline-warning");
            }
            activeBtn.classList.remove("btn-outline-secondary");
            activeBtn.classList.add("btn-primary");
            sectionTabelSiswa.classList.toggle("d-none", !showSiswa);
            sectionTabelPengajar.classList.toggle("d-none", !showPengajar);
        }
        tabPenggunaSemua.addEventListener("click", function () { setPenggunaTab(tabPenggunaSemua, true, true); });
        tabPenggunaSiswa.addEventListener("click", function () { setPenggunaTab(tabPenggunaSiswa, true, false); });
        tabPenggunaPengajar.addEventListener("click", function () { setPenggunaTab(tabPenggunaPengajar, false, true); });
    }

    // 5. Siswa: Pengumpulan Tugas Tabs & Drag-and-Drop
    var tabUploadBtn = document.getElementById("tabUploadBtn");
    var tabTulisBtn = document.getElementById("tabTulisBtn");
    var panelUploadFile = document.getElementById("panelUploadFile");
    var panelTulisJawaban = document.getElementById("panelTulisJawaban");

    if (tabUploadBtn && tabTulisBtn && panelUploadFile && panelTulisJawaban) {
        tabUploadBtn.addEventListener("click", function () {
            tabUploadBtn.classList.add("active");
            tabTulisBtn.classList.remove("active");
            panelUploadFile.classList.remove("d-none");
            panelTulisJawaban.classList.add("d-none");
        });

        tabTulisBtn.addEventListener("click", function () {
            tabTulisBtn.classList.add("active");
            tabUploadBtn.classList.remove("active");
            panelTulisJawaban.classList.remove("d-none");
            panelUploadFile.classList.add("d-none");
        });
    }

    var dropzone = document.getElementById("dropzoneArea");
    var fileInput = document.getElementById("realFileInput");
    var fileNameDisplay = document.getElementById("selectedFileName");

    if (dropzone && fileInput) {
        dropzone.addEventListener("click", function () {
            fileInput.click();
        });

        fileInput.addEventListener("change", function () {
            if (fileInput.files.length > 0 && fileNameDisplay) {
                fileNameDisplay.style.display = "block";
                fileNameDisplay.textContent = "File terpilih: " + fileInput.files[0].name;
            }
        });

        ["dragenter", "dragover"].forEach(function (evt) {
            dropzone.addEventListener(evt, function (e) {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.add("dragover");
            });
        });

        ["dragleave", "drop"].forEach(function (evt) {
            dropzone.addEventListener(evt, function (e) {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove("dragover");
            });
        });

        dropzone.addEventListener("drop", function (e) {
            var files = e.dataTransfer ? e.dataTransfer.files : null;
            if (files && files.length > 0) {
                fileInput.files = files;
                if (fileNameDisplay) {
                    fileNameDisplay.style.display = "block";
                    fileNameDisplay.textContent = "File terpilih: " + files[0].name;
                }
            }
        });
    }

    // 6. Sinkronisasi Foto Profil & Data Pengguna di Sidebar/Topbar Lintas Halaman (Admin, Pengajar, Siswa)
    var DEFAULT_AVATAR_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

    function resolveLmsFotoUrl(fotoUrl) {
        if (!fotoUrl || typeof fotoUrl !== "string") return "";
        var trimmed = fotoUrl.trim();
        if (!trimmed) return "";
        if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
        var idx = trimmed.indexOf("/backend/uploads/");
        if (idx !== -1 && typeof API_BASE_URL === "string" && API_BASE_URL !== "") {
            return API_BASE_URL + trimmed.substring(idx);
        }
        return trimmed;
    }

    function applyLmsAvatarUI(fotoUrl) {
        var resolved = resolveLmsFotoUrl(fotoUrl);
        document.querySelectorAll(".lms-sidebar-avatar, .lms-topbar-avatar").forEach(function (box) {
            if (!resolved) {
                box.innerHTML = DEFAULT_AVATAR_SVG;
                return;
            }
            var existingImg = box.querySelector("img[data-lms-foto]");
            if (existingImg && existingImg.getAttribute("data-lms-foto") === resolved) {
                return;
            }
            box.style.overflow = "hidden";
            box.innerHTML = "";
            var img = document.createElement("img");
            img.src = resolved;
            img.alt = "Foto Profil";
            img.setAttribute("data-lms-foto", resolved);
            img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;";
            img.addEventListener("error", function () {
                box.innerHTML = DEFAULT_AVATAR_SVG;
            });
            box.appendChild(img);
        });
    }

    function syncLmsUserCache(patch) {
        if (!patch || typeof patch !== "object") return;
        try {
            var base = (typeof getCurrentUser === "function" ? getCurrentUser() : null) || {};
            var next = Object.assign({}, base, patch);
            var raw = JSON.stringify(next);
            sessionStorage.setItem("lms_user", raw);
            localStorage.setItem("lms_user", raw);
        } catch (e) {
            // abaikan kuota storage
        }
    }

    window.resolveLmsFotoUrl = resolveLmsFotoUrl;
    window.applyLmsAvatarUI = applyLmsAvatarUI;
    window.syncLmsUserCache = syncLmsUserCache;

    if (typeof getCurrentUser === "function") {
        var cachedAuthUser = getCurrentUser();
        if (cachedAuthUser && cachedAuthUser.foto_profil) {
            applyLmsAvatarUI(cachedAuthUser.foto_profil);
        }
        var hasChromeAvatars = document.querySelector(".lms-sidebar-avatar, .lms-topbar-avatar");
        if (cachedAuthUser && cachedAuthUser.role && hasChromeAvatars && typeof apiRequest === "function") {
            if (!window.__lmsProfilSyncPromise) {
                window.__lmsProfilSyncPromise = apiRequest("../../backend/api/profil/get.php", { method: "GET" })
                    .then(function (res) {
                        if (res && res.data) {
                            var foto = res.data.foto_profil || null;
                            syncLmsUserCache({
                                id: res.data.id || cachedAuthUser.id,
                                nama: res.data.nama || cachedAuthUser.nama,
                                email: res.data.email || null,
                                kode: res.data.kode || cachedAuthUser.kode || null,
                                role: res.data.role || cachedAuthUser.role,
                                foto_profil: foto
                            });
                            applyLmsAvatarUI(foto);
                        }
                        return res;
                    })
                    .catch(function () { return null; });
            }
        }
    }

    // 7. Sinkronisasi Nama & Email Pengguna Asli di Halaman Tanpa siswa-common.js (mis. profil / ubah-password)
    if (document.body && document.body.getAttribute("data-role") === "siswa") {
        if (typeof getCurrentUser === "function") {
            var loggedUser = getCurrentUser();
            if (loggedUser && loggedUser.role === "siswa") {
                var welcomeEl = document.getElementById("welcomeText");
                var sidebarEmailEl = document.getElementById("sidebarUserEmail");
                var topbarNameEl = document.getElementById("topbarUserName");
                var topbarEmailEl = document.getElementById("topbarUserEmail");

                if (welcomeEl && (!welcomeEl.textContent || welcomeEl.textContent.trim() === "Memuat..." || welcomeEl.textContent.indexOf("Halo, ") === 0 || welcomeEl.textContent.indexOf("Siswa: ") === 0)) {
                    welcomeEl.textContent = loggedUser.nama || "Siswa";
                }
                if (sidebarEmailEl && (!sidebarEmailEl.textContent || sidebarEmailEl.textContent.trim() === "-")) {
                    sidebarEmailEl.textContent = loggedUser.email || "Email belum diatur";
                }
                if (topbarNameEl && (!topbarNameEl.textContent || topbarNameEl.textContent.trim() === "-")) {
                    topbarNameEl.textContent = loggedUser.nama || "Siswa";
                }
                if (topbarEmailEl && (!topbarEmailEl.textContent || topbarEmailEl.textContent.trim() === "-")) {
                    topbarEmailEl.textContent = loggedUser.email || "-";
                }
            }
        }
    }

    // 7. Siswa: Cetak Rapor (report.html) & 4 Box Dashboard Interaktif
    var btnCetakRapor = document.getElementById("btnCetakRapor");
    if (btnCetakRapor) {
        btnCetakRapor.addEventListener("click", function () {
            window.print();
        });
    }
    var siswaDashBoxes = [
        { id: "statKuis", href: "kuis.html" },
        { id: "statMateri", href: "mapel.html" },
        { id: "statTugas", href: "tugas.html" },
        { id: "statPresensi", href: "absensi.html" }
    ];
    siswaDashBoxes.forEach(function (item) {
        var el = document.getElementById(item.id);
        var card = el && el.closest(".lms-stat-card-vibrant");
        if (card) {
            card.style.cursor = "pointer";
            card.setAttribute("title", "Klik untuk membuka halaman detail");
            card.addEventListener("click", function () {
                window.location.href = item.href;
            });
        }
    });

    // 8. Sistem Notifikasi Global Lintas Peran (Admin, Pengajar, Siswa)
    if (typeof apiRequest === "function" && typeof getLoggedInUser === "function") {
        var notifUser = getLoggedInUser();
        if (notifUser && notifUser.role) {
            var bellBtn = document.querySelector("#notifDropdown, .lms-topbar .lms-icon-btn[title*='Notifikasi'], .lms-topbar button[data-bs-toggle='dropdown'] .bi-bell, .lms-topbar .bi-bell");
            if (bellBtn && bellBtn.tagName !== "BUTTON") {
                bellBtn = bellBtn.closest("button");
            }
            var notifContainer = document.getElementById("notifListContainer");
            var notifBadge = document.getElementById("notifBadgeCount");

            if (bellBtn && !notifContainer) {
                bellBtn.setAttribute("data-bs-toggle", "dropdown");
                bellBtn.setAttribute("aria-expanded", "false");
                bellBtn.style.position = "relative";
                var wrap = bellBtn.parentElement;
                if (wrap && !wrap.classList.contains("dropdown")) {
                    wrap.classList.add("dropdown");
                }
                notifBadge = document.createElement("span");
                notifBadge.id = "notifBadgeCount";
                notifBadge.className = "position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger";
                notifBadge.style.fontSize = "10px";
                notifBadge.style.display = "none";
                bellBtn.appendChild(notifBadge);

                var menu = document.createElement("div");
                menu.className = "dropdown-menu dropdown-menu-end shadow-sm p-0";
                menu.style.minWidth = "300px";
                menu.style.maxHeight = "360px";
                menu.style.overflowY = "auto";
                menu.innerHTML = '<div class="d-flex justify-content-between align-items-center px-3 py-2 border-bottom bg-light"><strong class="small">Notifikasi</strong><button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" id="btnMarkAllNotifRead">Tandai semua dibaca</button></div><div id="notifListContainer"></div>';
                if (bellBtn.nextElementSibling && bellBtn.nextElementSibling.classList.contains("dropdown-menu")) {
                    bellBtn.nextElementSibling.remove();
                }
                bellBtn.after(menu);
                notifContainer = document.getElementById("notifListContainer");
            }

            if (notifContainer) {
                var loadGlobalNotifs = function () {
                    apiRequest("../../backend/api/notifikasi/list.php", { method: "GET" }).then(function (res) {
                        var data = (res && res.data) || {};
                        var items = Array.isArray(data.notifications) ? data.notifications : [];
                        var unread = Number(data.unread_count || 0);
                        if (notifBadge) {
                            if (notifBadge.classList.contains("rounded-pill")) {
                                notifBadge.textContent = unread > 99 ? "99+" : String(unread);
                                notifBadge.style.display = unread > 0 ? "inline-block" : "none";
                            } else {
                                notifBadge.textContent = unread + " Baru";
                            }
                        }
                        if (!items.length) {
                            notifContainer.innerHTML = '<span class="dropdown-item-text py-2 px-3 small text-muted d-block">Belum ada notifikasi.</span>';
                            return;
                        }
                        notifContainer.innerHTML = items.slice(0, 8).map(function (it) {
                            var bg = Number(it.is_read) === 0 ? "bg-light fw-semibold" : "";
                            var href = it.tautan || "#";
                            return '<a href="' + href + '" class="dropdown-item py-2 px-3 border-bottom text-wrap small global-notif-item ' + bg + '" data-notif-id="' + it.id_notifikasi + '">' +
                                '<div class="d-flex justify-content-between"><span>' + String(it.judul || "").replace(/</g, "&lt;") + '</span>' +
                                (Number(it.is_read) === 0 ? '<span class="badge bg-primary ms-1">Baru</span>' : '') + '</div>' +
                                '<div class="text-muted" style="font-size:11px;">' + String(it.pesan || "").replace(/</g, "&lt;") + '</div></a>';
                        }).join("");
                    }).catch(function () {});
                };

                loadGlobalNotifs();

                document.addEventListener("click", function (ev) {
                    var markBtn = ev.target && ev.target.closest("#btnMarkAllNotifRead");
                    if (markBtn) {
                        ev.preventDefault();
                        apiRequest("../../backend/api/notifikasi/mark_read.php", { method: "POST", body: { all: true } }).then(loadGlobalNotifs).catch(function () {});
                        return;
                    }
                    var itemEl = ev.target && ev.target.closest(".global-notif-item");
                    if (itemEl) {
                        var nid = Number(itemEl.getAttribute("data-notif-id") || 0);
                        if (nid > 0) {
                            apiRequest("../../backend/api/notifikasi/mark_read.php", { method: "POST", body: { id_notifikasi: nid } }).catch(function () {});
                        }
                    }
                });
            }
        }
    }
})();
