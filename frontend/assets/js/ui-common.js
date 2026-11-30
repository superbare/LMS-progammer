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

    // 1. Mobile Sidebar Drawer (#menuToggle & #appSidebar)
    var menuToggle = document.getElementById("menuToggle");
    var appSidebar = document.getElementById("appSidebar");
    if (menuToggle && appSidebar) {
        menuToggle.addEventListener("click", function () {
            appSidebar.classList.toggle("open");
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

    // 3. Tanggal Hari Ini (#currentDateText)
    var currentDateEl = document.getElementById("currentDateText");
    if (currentDateEl) {
        var now = new Date();
        currentDateEl.textContent = now.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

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
        function setPenggunaTab(activeBtn, showSiswa, showPengajar) {
            [tabPenggunaSemua, tabPenggunaSiswa, tabPenggunaPengajar].forEach(function (b) {
                b.classList.remove("btn-primary");
                b.classList.add("btn-outline-secondary");
            });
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

    // 6. Siswa: Video Cover Click Handler (materi-detail.html)
    var videoCover = document.getElementById("videoCover");
    var videoIframe = document.getElementById("videoIframe");
    if (videoCover && videoIframe) {
        videoCover.addEventListener("click", function () {
            videoCover.classList.add("d-none");
            videoIframe.classList.remove("d-none");
        });
    }

    // 7. Siswa: Presensi Hari Ini UI Feedback (absensi.html)
    var btnHadir = document.getElementById("btnHadirHariIni");
    var hadirMessage = document.getElementById("hadirMessage");
    if (btnHadir && hadirMessage) {
        btnHadir.addEventListener("click", function () {
            btnHadir.disabled = true;
            btnHadir.textContent = "Tercatat Hadir ✓";
            btnHadir.classList.remove("btn-submit-attendance");
            btnHadir.classList.add("btn-sm", "btn-success");
            hadirMessage.hidden = false;
            hadirMessage.style.background = "#e8f8e8";
            hadirMessage.style.borderColor = "#2e7d32";
            hadirMessage.style.color = "#1b5e20";
            hadirMessage.textContent = "Kehadiran Anda pada pertemuan hari ini berhasil dicatat!";
        });
    }

    // 8. Siswa: Kuis Detail Pilihan & Navigasi Nomor Soal (kuis-detail.html)
    var quizOptions = document.querySelectorAll(".lms-quiz-option");
    if (quizOptions.length > 0) {
        quizOptions.forEach(function (opt) {
            opt.addEventListener("click", function () {
                quizOptions.forEach(function (o) {
                    o.classList.remove("selected");
                });
                opt.classList.add("selected");
            });
        });
    }

    var numBoxes = document.querySelectorAll(".lms-number-box");
    if (numBoxes.length > 0) {
        numBoxes.forEach(function (box) {
            box.addEventListener("click", function () {
                numBoxes.forEach(function (b) {
                    if (b.classList.contains("current")) {
                        b.classList.remove("current");
                        b.classList.add("answered");
                    }
                });
                box.classList.remove("answered");
                box.classList.add("current");
                var no = box.getAttribute("data-no");
                var progressText = document.getElementById("progressText");
                var quizProgressBar = document.getElementById("quizProgressBar");
                if (progressText && no) {
                    progressText.textContent = "Soal " + no + " dari 10";
                }
                if (quizProgressBar && no) {
                    quizProgressBar.style.width = (parseInt(no, 10) * 10) + "%";
                }
            });
        });
    }

    // 9. Siswa: Modal Ubah Foto Profil (profil.html)
    var inputFotoProfil = document.getElementById("inputFotoProfil");
    var previewFotoModal = document.getElementById("previewFotoModal");
    var btnSimpanFoto = document.getElementById("btnSimpanFoto");
    var avatarPreview = document.getElementById("avatarPreview");

    if (inputFotoProfil && previewFotoModal) {
        inputFotoProfil.addEventListener("change", function () {
            var file = inputFotoProfil.files && inputFotoProfil.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function (ev) {
                previewFotoModal.innerHTML = "<img src=\"" + ev.target.result + "\" alt=\"Preview\" class=\"w-100 h-100 object-fit-cover rounded-circle\">";
            };
            reader.readAsDataURL(file);
        });
    }

    if (btnSimpanFoto && previewFotoModal && avatarPreview) {
        btnSimpanFoto.addEventListener("click", function () {
            var img = previewFotoModal.querySelector("img");
            if (img) {
                avatarPreview.innerHTML = "<img src=\"" + img.src + "\" alt=\"Foto Profil\" class=\"w-100 h-100 object-fit-cover rounded-circle\">";
            }
        });
    }

    // 10. Siswa: Filter Tab Materi, Tugas, & Kuis (UI Filter)
    function bindFilterTabs(containerId, itemSelector, dataAttr, btnAttr) {
        var container = document.getElementById(containerId);
        if (!container) return;
        var buttons = container.querySelectorAll("button[" + btnAttr + "]");
        buttons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var val = btn.getAttribute(btnAttr);
                buttons.forEach(function (b) {
                    b.classList.remove("btn-primary");
                    b.classList.add("btn-outline-secondary");
                });
                btn.classList.remove("btn-outline-secondary");
                btn.classList.add("btn-primary");
                document.querySelectorAll(itemSelector).forEach(function (item) {
                    var itemVal = item.getAttribute(dataAttr);
                    item.classList.toggle("d-none", val !== "semua" && itemVal !== val);
                });
            });
        });
    }

    bindFilterTabs("materiTypeTabs", "[data-materi-type]", "data-materi-type", "data-filter-type");
    bindFilterTabs("tugasStatusTabs", "[data-tugas-status]", "data-tugas-status", "data-filter-status");

    // Kuis filter tabs (supports .lms-kuis-card badge text)
    var kuisStatusTabs = document.getElementById("kuisStatusTabs");
    if (kuisStatusTabs) {
        var kuisBtns = kuisStatusTabs.querySelectorAll("button[data-kuis-tab]");
        kuisBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var tab = btn.getAttribute("data-kuis-tab");
                kuisBtns.forEach(function (b) {
                    b.classList.remove("btn-primary");
                    b.classList.add("btn-outline-secondary");
                });
                btn.classList.remove("btn-outline-secondary");
                btn.classList.add("btn-primary");
                document.querySelectorAll(".lms-kuis-card").forEach(function (card) {
                    var txt = card.textContent.toLowerCase();
                    var show = tab === "semua" ||
                        (tab === "tersedia" && txt.indexOf("tersedia") !== -1) ||
                        (tab === "selesai" && txt.indexOf("selesai") !== -1) ||
                        (tab === "terlewat" && txt.indexOf("lewat waktu") !== -1);
                    card.classList.toggle("d-none", !show);
                });
            });
        });
    }

    // 11. Siswa: Tandai Materi Dipelajari, Kirim Izin Absensi UI & Cetak Rapor
    var btnTandaiSelesai = document.getElementById("btnTandaiSelesai");
    if (btnTandaiSelesai) {
        btnTandaiSelesai.addEventListener("click", function () {
            btnTandaiSelesai.classList.remove("btn-outline-success");
            btnTandaiSelesai.classList.add("btn-success");
            btnTandaiSelesai.textContent = "✓ Sudah Dipelajari";
            btnTandaiSelesai.disabled = true;
        });
    }

    var btnKirimIzin = document.getElementById("btnKirimIzin");
    if (btnKirimIzin && hadirMessage) {
        btnKirimIzin.addEventListener("click", function () {
            var jenis = document.getElementById("izinJenis");
            var label = jenis && jenis.value === "sakit" ? "Sakit" : "Izin";
            if (btnHadir) {
                btnHadir.disabled = true;
                btnHadir.textContent = "Tercatat " + label;
                btnHadir.classList.remove("btn-submit-attendance");
                btnHadir.classList.add("btn-sm", "btn-warning");
            }
            hadirMessage.hidden = false;
            hadirMessage.style.background = "#fffbeb";
            hadirMessage.style.borderColor = "#d97706";
            hadirMessage.style.color = "#92400e";
            hadirMessage.textContent = "Pengajuan " + label + " hari ini telah dicatat (UI Preview).";
        });
    }

    var btnCetakRapor = document.getElementById("btnCetakRapor");
    if (btnCetakRapor) {
        btnCetakRapor.addEventListener("click", function () {
            window.print();
        });
    }
})();
