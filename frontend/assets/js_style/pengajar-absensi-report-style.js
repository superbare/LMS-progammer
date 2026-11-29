
/*
================================================================================
LOKASI FILE : frontend/assets/js_style/pengajar-absensi-report-style.js
GUNA FILE   : Interaksi tampilan halaman Report Absensi.
              - Menu sidebar mobile
              - Modal konfirmasi logout
              - Tombol cetak laporan
================================================================================
*/

document.addEventListener("DOMContentLoaded", function () {
    const sidebar = document.getElementById("appSidebar");
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    const openLogoutModal = document.getElementById("openLogoutModal");
    const logoutModalBackdrop = document.getElementById("logoutModalBackdrop");
    const btnBatalLogout = document.getElementById("btnBatalLogout");
    const btnKonfirmasiLogout = document.getElementById("btnKonfirmasiLogout");
    const logoutButton = document.getElementById("logoutButton");

    const printReportButton = document.getElementById("printReportButton");

    /* ================= SIDEBAR MOBILE ================= */

    function openSidebar() {
        if (!sidebar) return;

        sidebar.classList.add("open");
        sidebarOverlay?.classList.add("show");
        menuToggle?.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
    }

    function closeSidebar() {
        if (!sidebar) return;

        sidebar.classList.remove("open");
        sidebarOverlay?.classList.remove("show");
        menuToggle?.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
    }

    menuToggle?.addEventListener("click", function () {
        if (sidebar?.classList.contains("open")) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    sidebarOverlay?.addEventListener("click", closeSidebar);

    sidebar?.querySelectorAll(".lms-sidebar-link").forEach(function (link) {
        link.addEventListener("click", closeSidebar);
    });

    window.addEventListener("resize", function () {
        if (window.innerWidth > 991.98) {
            closeSidebar();
        }
    });

    /* ================= MODAL LOGOUT ================= */

    function showLogoutModal() {
        if (!logoutModalBackdrop) return;

        logoutModalBackdrop.classList.add("show");
        logoutModalBackdrop.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        btnBatalLogout?.focus();
    }

    function hideLogoutModal() {
        if (!logoutModalBackdrop) return;

        logoutModalBackdrop.classList.remove("show");
        logoutModalBackdrop.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        openLogoutModal?.focus();
    }

    openLogoutModal?.addEventListener("click", showLogoutModal);
    btnBatalLogout?.addEventListener("click", hideLogoutModal);

    logoutModalBackdrop?.addEventListener("click", function (event) {
        if (event.target === logoutModalBackdrop) {
            hideLogoutModal();
        }
    });

    btnKonfirmasiLogout?.addEventListener("click", function () {
        /*
         * Klik tombol logout asli agar listener auth.js tetap digunakan.
         * Tidak membuat proses logout baru.
         */
        logoutButton?.click();
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            if (logoutModalBackdrop?.classList.contains("show")) {
                hideLogoutModal();
            }

            closeSidebar();
        }
    });

    /* ================= CETAK LAPORAN ================= */

    printReportButton?.addEventListener("click", function () {
        window.print();
    });
});
