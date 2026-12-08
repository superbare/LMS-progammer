/*
================================================================================
LOKASI FILE : frontend/assets/js/profil.js
GUNA FILE   : Logika halaman profil terpadu untuk ketiga peran:
              admin, pengajar, dan siswa.
              - Menyinkronkan sesi aktif dari GET ../../backend/api/profil/get.php
              - Memastikan peran cocok dengan halaman aktif (mencegah akun tertukar)
              - Mengganti email akun (POST ../../backend/api/profil/update_email.php)
================================================================================
*/

(function () {
    "use strict";

    const API = {
        get: "../../backend/api/profil/get.php",
        updateEmail: "../../backend/api/profil/update_email.php"
    };

    const EMAIL_MAX_LENGTH = 100;
    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const ROLE_LABEL = {
        admin: "Administrator",
        pengajar: "Pengajar",
        siswa: "Siswa"
    };

    const expectedRole = document.body.getAttribute("data-role") || null;
    const user = requireAuth(expectedRole);

    if (!user) return;

    const messageEl = document.getElementById("profilMessage");
    const form = document.getElementById("emailForm");
    const emailInput = document.getElementById("profilEmail");
    const saveButton = document.getElementById("saveEmailButton");

    let currentEmail = "";

    function showMessage(text, type) {
        if (!messageEl) return;

        messageEl.hidden = false;
        messageEl.classList.remove("d-none", "alert-success", "alert-danger");
        messageEl.textContent = text;

        if (type === "success") {
            messageEl.classList.add("alert-success");
            messageEl.style.background = "#e8f8e8";
            messageEl.style.borderColor = "#2e7d32";
            messageEl.style.color = "#1b5e20";
        } else {
            messageEl.classList.add("alert-danger");
            messageEl.style.background = "#fdecea";
            messageEl.style.borderColor = "#c62828";
            messageEl.style.color = "#b71c1c";
        }
    }

    function hideMessage() {
        if (!messageEl) return;

        messageEl.hidden = true;
        if (messageEl.classList.contains("alert")) {
            messageEl.classList.add("d-none");
        }
        messageEl.textContent = "";
    }

    function showCurrentEmail(email) {
        currentEmail = email || "";

        const emailElement = document.getElementById("profilEmailSaatIni");
        if (emailElement) {
            emailElement.textContent = currentEmail || "Belum diisi";
        }
    }

    function renderProfileFields(data) {
        if (!data) return;

        const namaVal = data.nama || "-";
        const kodeVal = data.kode || "-";
        const emailVal = data.email || "";
        const roleVal = data.role || expectedRole || "-";

        const namaElement = document.getElementById("profilNama");
        const kodeElement = document.getElementById("profilKode");
        const roleElement = document.getElementById("profilRole");
        const displayNamaEl = document.getElementById("profilNamaDisplay");
        const inputNamaEl = document.getElementById("inputNamaLengkap");
        const inputKodeEl = document.getElementById("inputNisn");

        if (namaElement) namaElement.textContent = namaVal;
        if (kodeElement) kodeElement.textContent = kodeVal;
        if (displayNamaEl) displayNamaEl.textContent = namaVal;
        if (inputNamaEl) inputNamaEl.value = namaVal;
        if (inputKodeEl) inputKodeEl.value = kodeVal;
        if (emailInput) emailInput.value = emailVal;
        if (roleElement) roleElement.textContent = ROLE_LABEL[roleVal] || roleVal;

        const sidebarNameEl = document.getElementById("welcomeText");
        const sidebarEmailEl = document.getElementById("sidebarUserEmail");
        const topbarNameEl = document.getElementById("topbarUserName");
        const topbarEmailEl = document.getElementById("topbarUserEmail");

        if (sidebarNameEl) {
            sidebarNameEl.textContent = roleVal === "admin"
                ? ("Admin: " + namaVal)
                : namaVal;
        }
        if (sidebarEmailEl) sidebarEmailEl.textContent = emailVal || "Email belum diatur";
        if (topbarNameEl) topbarNameEl.textContent = namaVal;
        if (topbarEmailEl) topbarEmailEl.textContent = emailVal || "-";

        showCurrentEmail(emailVal);
    }

    // Tampilkan langsung dari cache sesi agar tidak muncul teks default/kosong
    renderProfileFields(user);

    async function loadProfil() {
        try {
            const result = await apiRequest(API.get, { method: "GET" });
            const data = result.data || {};

            // Cegah akun tertukar antar peran jika cookie sesi berubah di tab lain
            if (expectedRole && data.role && data.role !== expectedRole) {
                logout();
                return;
            }

            // Sinkronkan sessionStorage dengan data otoritatif dari server PHP session
            try {
                sessionStorage.setItem("lms_user", JSON.stringify({
                    id: data.id || user.id,
                    role: data.role || expectedRole,
                    nama: data.nama || user.nama,
                    email: data.email || null,
                    kode: data.kode || null
                }));
            } catch (e) {
                // abaikan
            }

            renderProfileFields(data);

            const inputKelasEl = document.getElementById("inputKelas");
            const badgeKelasEl = document.getElementById("profilKelasTerdaftar");
            if ((inputKelasEl || badgeKelasEl) && data.role === "siswa") {
                try {
                    const kRes = await apiRequest("../../backend/api/siswa/kelas/list.php", { method: "GET" });
                    const activeClasses = (kRes.data || []).filter(function (k) {
                        return k.status_tahun_ajaran === "aktif";
                    });
                    const targetList = activeClasses.length > 0 ? activeClasses : (kRes.data || []);
                    let summaryText = "Belum terdaftar kelas";
                    if (targetList.length > 0) {
                        const firstTa = targetList[0].nama_tahun_ajaran || "";
                        summaryText = targetList.length + " Mata Pelajaran" + (firstTa ? (" (TA " + firstTa + ")") : "");
                    }
                    if (inputKelasEl) inputKelasEl.value = summaryText;
                    if (badgeKelasEl) badgeKelasEl.textContent = summaryText;
                } catch (errKelas) {
                    if (inputKelasEl) inputKelasEl.value = "-";
                    if (badgeKelasEl) badgeKelasEl.textContent = "-";
                }
            }
        } catch (error) {
            showMessage(error.message || "Gagal memuat data profil.", "error");
        }
    }

    async function submitEmail(event) {
        event.preventDefault();
        hideMessage();

        const newEmail = emailInput.value.trim();

        if (!newEmail) {
            showMessage("Email baru wajib diisi.", "error");
            return;
        }
        if (newEmail.length > EMAIL_MAX_LENGTH) {
            showMessage("Email maksimal " + EMAIL_MAX_LENGTH + " karakter.", "error");
            return;
        }
        if (!EMAIL_PATTERN.test(newEmail)) {
            showMessage("Format email tidak valid. Contoh: nama@contoh.com", "error");
            return;
        }
        if (newEmail.toLowerCase() === currentEmail.toLowerCase()) {
            showMessage("Email baru sama dengan email saat ini.", "error");
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Menyimpan...";

        try {
            const result = await apiRequest(API.updateEmail, {
                method: "POST",
                body: { email: newEmail }
            });

            const savedEmail = (result.data && result.data.email) ? result.data.email : newEmail;
            showCurrentEmail(savedEmail);

            if (emailInput) emailInput.value = savedEmail;

            const sidebarEmailEl = document.getElementById("sidebarUserEmail");
            const topbarEmailEl = document.getElementById("topbarUserEmail");
            if (sidebarEmailEl) sidebarEmailEl.textContent = savedEmail;
            if (topbarEmailEl) topbarEmailEl.textContent = savedEmail;

            try {
                const cached = JSON.parse(sessionStorage.getItem("lms_user") || "{}");
                cached.email = savedEmail;
                sessionStorage.setItem("lms_user", JSON.stringify(cached));
            } catch (e) {
                // abaikan
            }

            showMessage(result.message || "Email berhasil diperbarui.", "success");
        } catch (error) {
            showMessage(error.message || "Gagal memperbarui email.", "error");
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Simpan Perubahan Email";
        }
    }

    // Tab Navigasi Profil Seragam (Informasi Akun/Pribadi vs Keamanan & Password)
    const tabPrimary = document.getElementById("tabBtnPribadi") || document.getElementById("tabBtnEmail");
    const tabSecurity = document.getElementById("tabBtnKeamanan");
    const contentPrimary = document.getElementById("contentTabPribadi") || document.getElementById("contentTabEmail");
    const contentSecurity = document.getElementById("contentTabKeamanan");

    if (tabPrimary && tabSecurity && contentPrimary && contentSecurity) {
        tabPrimary.addEventListener("click", function () {
            tabPrimary.classList.add("active");
            tabSecurity.classList.remove("active");
            contentPrimary.classList.remove("d-none");
            contentSecurity.classList.add("d-none");
        });
        tabSecurity.addEventListener("click", function () {
            tabSecurity.classList.add("active");
            tabPrimary.classList.remove("active");
            contentSecurity.classList.remove("d-none");
            contentPrimary.classList.add("d-none");
        });
    }

    const logoutButton = document.getElementById("logoutButton");
    if (logoutButton && !logoutButton.dataset.boundLogout) {
        logoutButton.dataset.boundLogout = "1";
        logoutButton.addEventListener("click", function () {
            logout();
        });
    }

    if (form) {
        form.addEventListener("submit", submitEmail);
    }

    loadProfil();
})();
