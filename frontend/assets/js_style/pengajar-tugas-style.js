
/*
================================================================================
LOKASI FILE : frontend/assets/js_style/pengajar-tugas-style.js
GUNA FILE   : Interaksi visual halaman tugas pengajar.
              - Sidebar mobile
              - Modal konfirmasi logout
              - Tampilan nama file lampiran
              Tidak mengubah logika API tugas.
================================================================================
*/

(function () {
    "use strict";

    // =====================================================
    // SIDEBAR MOBILE
    // =====================================================

    const sidebar = document.getElementById("appSidebar");
    const menuToggle = document.getElementById("menuToggle");

    if (sidebar && menuToggle) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", function (event) {
            const clickedInsideSidebar = sidebar.contains(event.target);
            const clickedMenuButton = menuToggle.contains(event.target);

            if (
                window.innerWidth <= 991.98 &&
                sidebar.classList.contains("open") &&
                !clickedInsideSidebar &&
                !clickedMenuButton
            ) {
                sidebar.classList.remove("open");
            }
        });

        sidebar.querySelectorAll(".lms-sidebar-link").forEach(function (link) {
            link.addEventListener("click", function () {
                if (window.innerWidth <= 991.98) {
                    sidebar.classList.remove("open");
                }
            });
        });
    }

    // =====================================================
    // MODAL LOGOUT
    // =====================================================

    const logoutModal = document.getElementById("logoutModalBackdrop");
    const openLogoutModal = document.getElementById("openLogoutModal");
    const cancelLogout = document.getElementById("btnBatalLogout");
    const confirmLogout = document.getElementById("btnKonfirmasiLogout");
    const originalLogoutButton = document.getElementById("logoutButton");

    function showLogoutModal() {
        if (!logoutModal) return;

        logoutModal.classList.add("show");
        logoutModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("lms-modal-open");

        if (cancelLogout) {
            cancelLogout.focus();
        }
    }

    function hideLogoutModal() {
        if (!logoutModal) return;

        logoutModal.classList.remove("show");
        logoutModal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("lms-modal-open");

        if (openLogoutModal) {
            openLogoutModal.focus();
        }
    }

    if (openLogoutModal) {
        openLogoutModal.addEventListener("click", showLogoutModal);
    }

    if (cancelLogout) {
        cancelLogout.addEventListener("click", hideLogoutModal);
    }

    if (logoutModal) {
        logoutModal.addEventListener("click", function (event) {
            if (event.target === logoutModal) {
                hideLogoutModal();
            }
        });
    }

    if (confirmLogout && originalLogoutButton) {
        confirmLogout.addEventListener("click", function () {
            // Menjalankan listener logout asli dari pengajar-common.js.
            originalLogoutButton.click();
        });
    }

    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            logoutModal &&
            logoutModal.classList.contains("show")
        ) {
            hideLogoutModal();
        }
    });

    // =====================================================
    // NAMA FILE LAMPIRAN
    // =====================================================

    const fileInput = document.getElementById("tugasFile");
    const fileNameText = document.getElementById("dropzoneTugasFileName");
    const dropzone = document.getElementById("tugasDropzone");

    const defaultFileText = "Pilih atau seret file lampiran ke sini";

    function updateFileName() {
        if (!fileInput || !fileNameText) return;

        if (fileInput.files && fileInput.files.length > 0) {
            fileNameText.textContent = fileInput.files[0].name;
        } else {
            fileNameText.textContent = defaultFileText;
        }
    }

    if (fileInput) {
        fileInput.addEventListener("change", updateFileName);
    }

    // =====================================================
    // DRAG AND DROP FILE
    // =====================================================

    if (dropzone && fileInput) {
        ["dragenter", "dragover"].forEach(function (eventName) {
            dropzone.addEventListener(eventName, function (event) {
                event.preventDefault();
                event.stopPropagation();
                dropzone.classList.add("is-dragover");
            });
        });

        ["dragleave", "dragend", "drop"].forEach(function (eventName) {
            dropzone.addEventListener(eventName, function (event) {
                event.preventDefault();
                event.stopPropagation();
                dropzone.classList.remove("is-dragover");
            });
        });

        dropzone.addEventListener("drop", function (event) {
            const files = event.dataTransfer && event.dataTransfer.files;

            if (!files || files.length === 0) return;

            try {
                const transfer = new DataTransfer();
                transfer.items.add(files[0]);
                fileInput.files = transfer.files;
                updateFileName();
            } catch (error) {
                // Jika browser tidak mendukung pengisian file melalui DataTransfer,
                // pengguna tetap bisa memilih file melalui input biasa.
            }
        });
    }

    // Reset tampilan nama file ketika form direset.
    const createTugasForm = document.getElementById("createTugasForm");

    if (createTugasForm) {
        createTugasForm.addEventListener("reset", function () {
            window.setTimeout(updateFileName, 0);
        });
    }
})();
