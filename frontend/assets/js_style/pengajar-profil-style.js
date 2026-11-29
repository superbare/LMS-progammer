
/*
================================================================================
LOKASI FILE : frontend/assets/js_style/pengajar-profil-style.js
GUNA FILE   : Interaksi tampilan halaman Profil Pengajar.
              - Tab informasi pribadi dan keamanan.
              - Sidebar mobile.
              - Modal konfirmasi logout.
              Tidak mengubah logika utama LMS.
================================================================================
*/

document.addEventListener("DOMContentLoaded", function () {
    const body = document.body;

    // =========================================================
    // 1. TAB PROFIL
    // =========================================================

    const tabBtnPribadi = document.getElementById("tabBtnPribadi");
    const tabBtnKeamanan = document.getElementById("tabBtnKeamanan");

    const contentTabPribadi = document.getElementById("contentTabPribadi");
    const contentTabKeamanan = document.getElementById("contentTabKeamanan");

    function bukaTabProfil(tab) {
        const isPribadi = tab === "pribadi";

        tabBtnPribadi.classList.toggle("active", isPribadi);
        tabBtnKeamanan.classList.toggle("active", !isPribadi);

        tabBtnPribadi.setAttribute("aria-selected", String(isPribadi));
        tabBtnKeamanan.setAttribute("aria-selected", String(!isPribadi));

        contentTabPribadi.hidden = !isPribadi;
        contentTabKeamanan.hidden = isPribadi;
    }

    if (
        tabBtnPribadi &&
        tabBtnKeamanan &&
        contentTabPribadi &&
        contentTabKeamanan
    ) {
        tabBtnPribadi.addEventListener("click", function () {
            bukaTabProfil("pribadi");
        });

        tabBtnKeamanan.addEventListener("click", function () {
            bukaTabProfil("keamanan");
        });
    }

    // =========================================================
    // 2. SIDEBAR MOBILE
    // =========================================================

    const menuToggle = document.getElementById("menuToggle");
    const appSidebar = document.getElementById("appSidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    function bukaSidebar() {
        if (!appSidebar || !sidebarOverlay) return;

        appSidebar.classList.add("show");
        sidebarOverlay.classList.add("is-visible");
        body.classList.add("sidebar-open");
    }

    function tutupSidebar() {
        if (!appSidebar || !sidebarOverlay) return;

        appSidebar.classList.remove("show");
        sidebarOverlay.classList.remove("is-visible");
        body.classList.remove("sidebar-open");
    }

    if (menuToggle) {
        menuToggle.addEventListener("click", function () {
            if (appSidebar && appSidebar.classList.contains("show")) {
                tutupSidebar();
            } else {
                bukaSidebar();
            }
        });
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", tutupSidebar);
    }

    // =========================================================
    // 3. MODAL KONFIRMASI LOGOUT
    // =========================================================

    const openLogoutModal = document.getElementById("openLogoutModal");
    const logoutModalBackdrop = document.getElementById("logoutModalBackdrop");

    const btnBatalLogout = document.getElementById("btnBatalLogout");
    const btnKonfirmasiLogout = document.getElementById("btnKonfirmasiLogout");

    const logoutButton = document.getElementById("logoutButton");

    function bukaModalLogout() {
        if (!logoutModalBackdrop) return;

        logoutModalBackdrop.classList.add("is-visible");
        body.classList.add("modal-open");

        if (btnBatalLogout) {
            btnBatalLogout.focus();
        }
    }

    function tutupModalLogout() {
        if (!logoutModalBackdrop) return;

        logoutModalBackdrop.classList.remove("is-visible");
        body.classList.remove("modal-open");
    }

    if (openLogoutModal) {
        openLogoutModal.addEventListener("click", bukaModalLogout);
    }

    if (btnBatalLogout) {
        btnBatalLogout.addEventListener("click", tutupModalLogout);
    }

    if (logoutModalBackdrop) {
        logoutModalBackdrop.addEventListener("click", function (event) {
            if (event.target === logoutModalBackdrop) {
                tutupModalLogout();
            }
        });
    }

    if (btnKonfirmasiLogout) {
        btnKonfirmasiLogout.addEventListener("click", function () {
            tutupModalLogout();

            // Memicu tombol logout asli yang ditangani auth.js.
            if (logoutButton) {
                logoutButton.click();
            }
        });
    }

    // =========================================================
    // 4. TOMBOL ESCAPE
    // =========================================================

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            tutupSidebar();
            tutupModalLogout();
        }
    });
});
