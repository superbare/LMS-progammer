
/*
================================================================================
LOKASI FILE : frontend/assets/js_style/pengajar-absensi-style.js
GUNA FILE   : Interaksi visual halaman absensi pengajar.
              - Toggle sidebar pada perangkat mobile
              - Modal konfirmasi logout
              Tidak mengubah logika API absensi.
================================================================================
*/

(function () {
    "use strict";

    const sidebar = document.getElementById("appSidebar");
    const menuToggle = document.getElementById("menuToggle");

    const logoutModal = document.getElementById("logoutModalBackdrop");
    const openLogoutModal = document.getElementById("openLogoutModal");
    const cancelLogout = document.getElementById("btnBatalLogout");
    const confirmLogout = document.getElementById("btnKonfirmasiLogout");
    const originalLogoutButton = document.getElementById("logoutButton");

    // =====================================================
    // SIDEBAR MOBILE
    // =====================================================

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
            // Memicu listener logout asli dari pengajar-common.js.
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
})();
