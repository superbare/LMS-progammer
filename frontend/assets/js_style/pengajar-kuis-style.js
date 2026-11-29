
/*
================================================================================
LOKASI FILE : frontend/assets/js_style/pengajar-kuis-style.js
GUNA FILE   : Interaksi visual halaman Kelola Kuis Pengajar.
              Tidak mengubah logika utama LMS.
================================================================================
*/

document.addEventListener("DOMContentLoaded", function () {

    // =====================================================
    // SIDEBAR MOBILE
    // =====================================================

    const menuToggle = document.getElementById("menuToggle");
    const appSidebar = document.getElementById("appSidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    function openSidebar() {
        if (!appSidebar || !sidebarOverlay) return;

        appSidebar.classList.add("show");
        sidebarOverlay.classList.add("show");

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "true");
        }
    }

    function closeSidebar() {
        if (!appSidebar || !sidebarOverlay) return;

        appSidebar.classList.remove("show");
        sidebarOverlay.classList.remove("show");

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", function () {
            const isOpen = appSidebar &&
                appSidebar.classList.contains("show");

            if (isOpen) {
                closeSidebar();
            } else {
                openSidebar();
            }
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", closeSidebar);
    }

    // Tutup sidebar setelah memilih menu
    if (appSidebar) {
        const sidebarLinks = appSidebar.querySelectorAll(".lms-sidebar-link");

        sidebarLinks.forEach(function (link) {
            link.addEventListener("click", closeSidebar);
        });
    }

    // =====================================================
    // MODAL KONFIRMASI LOGOUT
    // =====================================================

    const openLogoutModal = document.getElementById("openLogoutModal");
    const logoutModalBackdrop = document.getElementById("logoutModalBackdrop");
    const btnBatalLogout = document.getElementById("btnBatalLogout");
    const btnKonfirmasiLogout = document.getElementById("btnKonfirmasiLogout");
    const logoutButton = document.getElementById("logoutButton");

    function showLogoutModal() {
        if (!logoutModalBackdrop) return;

        logoutModalBackdrop.classList.add("show");

        if (btnBatalLogout) {
            btnBatalLogout.focus();
        }
    }

    function hideLogoutModal() {
        if (!logoutModalBackdrop) return;

        logoutModalBackdrop.classList.remove("show");

        if (openLogoutModal) {
            openLogoutModal.focus();
        }
    }

    if (openLogoutModal) {
        openLogoutModal.addEventListener("click", showLogoutModal);
    }

    if (btnBatalLogout) {
        btnBatalLogout.addEventListener("click", hideLogoutModal);
    }

    // Klik area luar modal untuk menutup
    if (logoutModalBackdrop) {
        logoutModalBackdrop.addEventListener("click", function (event) {
            if (event.target === logoutModalBackdrop) {
                hideLogoutModal();
            }
        });
    }

    // Konfirmasi menggunakan tombol logout asli LMS
    if (btnKonfirmasiLogout) {
        btnKonfirmasiLogout.addEventListener("click", function () {
            if (logoutButton) {
                logoutButton.click();
            }
        });
    }

    // Tutup sidebar dan modal menggunakan tombol Escape
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeSidebar();

            if (
                logoutModalBackdrop &&
                logoutModalBackdrop.classList.contains("show")
            ) {
                hideLogoutModal();
            }
        }
    });

});
