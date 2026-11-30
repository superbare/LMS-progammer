
/*
================================================================================
LOKASI FILE : frontend/assets/js/profil.js
GUNA FILE   : Logika halaman profil untuk ketiga peran:
              admin, pengajar, dan siswa.

FUNGSI:
- Menampilkan nama, kode, peran, dan email.
- Mengganti email akun.
- Menampilkan informasi akun dari API.

API:
GET  ../../backend/api/profil/get.php
POST ../../backend/api/profil/update_email.php

DEPENDENSI:
api.js dan auth.js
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
        admin: "Admin",
        pengajar: "Pengajar",
        siswa: "Siswa"
    };

    const user = requireAuth(document.body.getAttribute("data-role"));

    if (!user) return;

    const messageEl = document.getElementById("profilMessage");
    const form = document.getElementById("emailForm");
    const emailInput = document.getElementById("profilEmail");
    const saveButton = document.getElementById("saveEmailButton");

    let currentEmail = "";

    function showMessage(text, type) {
        if (!messageEl) return;

        messageEl.hidden = false;
        messageEl.textContent = text;

        if (type === "success") {
            messageEl.style.background = "#e8f8e8";
            messageEl.style.borderColor = "#2e7d32";
            messageEl.style.color = "#1b5e20";
        } else {
            messageEl.style.background = "#fdecea";
            messageEl.style.borderColor = "#c62828";
            messageEl.style.color = "#b71c1c";
        }
    }

    function hideMessage() {
        if (!messageEl) return;

        messageEl.hidden = true;
        messageEl.textContent = "";
    }

    function showCurrentEmail(email) {
        currentEmail = email || "";

        const emailElement = document.getElementById("profilEmailSaatIni");

        if (emailElement) {
            emailElement.textContent = currentEmail || "Belum diisi";
        }
    }

    async function loadProfil() {
        try {
            const result = await apiRequest(API.get, {
                method: "GET"
            });

            const data = result.data || {};

            const namaElement = document.getElementById("profilNama");
            const kodeElement = document.getElementById("profilKode");
            const roleElement = document.getElementById("profilRole");
            const displayNamaEl = document.getElementById("profilNamaDisplay");
            const inputNamaEl = document.getElementById("inputNamaLengkap");
            const inputKodeEl = document.getElementById("inputNisn");
            const inputKelasEl = document.getElementById("inputKelas");

            if (namaElement) {
                namaElement.textContent = data.nama || "-";
            }

            if (kodeElement) {
                kodeElement.textContent = data.kode || "-";
            }

            if (displayNamaEl) {
                displayNamaEl.textContent = data.nama || "-";
            }

            if (inputNamaEl) {
                inputNamaEl.value = data.nama || "-";
            }

            if (inputKodeEl) {
                inputKodeEl.value = data.kode || "-";
            }

            if (emailInput) {
                emailInput.value = data.email || "";
            }

            const sidebarNameEl = document.getElementById("welcomeText");
            const sidebarEmailEl = document.getElementById("sidebarUserEmail");
            const topbarNameEl = document.getElementById("topbarUserName");
            const topbarEmailEl = document.getElementById("topbarUserEmail");
            if (sidebarNameEl) sidebarNameEl.textContent = data.nama || "-";
            if (sidebarEmailEl) sidebarEmailEl.textContent = data.email || "Email belum diatur";
            if (topbarNameEl) topbarNameEl.textContent = data.nama || "-";
            if (topbarEmailEl) topbarEmailEl.textContent = data.email || "-";

            if (roleElement) {
                roleElement.textContent =
                    ROLE_LABEL[data.role] || data.role || "-";
            }

            showCurrentEmail(data.email);

            if (inputKelasEl && data.role === "siswa") {
                try {
                    const kRes = await apiRequest("../../backend/api/siswa/kelas/list.php", { method: "GET" });
                    const activeClasses = (kRes.data || []).filter(function (k) {
                        return k.status_tahun_ajaran === "aktif";
                    });
                    const targetList = activeClasses.length > 0 ? activeClasses : (kRes.data || []);
                    if (targetList.length > 0) {
                        const firstTa = targetList[0].nama_tahun_ajaran || "";
                        inputKelasEl.value = targetList.length + " Mata Pelajaran" + (firstTa ? (" (TA " + firstTa + ")") : "");
                    } else {
                        inputKelasEl.value = "Belum terdaftar kelas";
                    }
                } catch (errKelas) {
                    inputKelasEl.value = "-";
                }
            }

        } catch (error) {
            showMessage(
                error.message || "Gagal memuat data profil.",
                "error"
            );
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
            showMessage(
                "Email maksimal " + EMAIL_MAX_LENGTH + " karakter.",
                "error"
            );
            return;
        }

        if (!EMAIL_PATTERN.test(newEmail)) {
            showMessage(
                "Format email tidak valid. Contoh: nama@contoh.com",
                "error"
            );
            return;
        }

        if (newEmail.toLowerCase() === currentEmail.toLowerCase()) {
            showMessage(
                "Email baru sama dengan email saat ini.",
                "error"
            );
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Menyimpan...";

        try {
            const result = await apiRequest(API.updateEmail, {
                method: "POST",
                body: {
                    email: newEmail
                }
            });

            const savedEmail = (result.data && result.data.email) ? result.data.email : newEmail;
            showCurrentEmail(savedEmail);

            if (emailInput) {
                emailInput.value = savedEmail;
            }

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

            showMessage(
                result.message || "Email berhasil diperbarui.",
                "success"
            );

        } catch (error) {
            showMessage(
                error.message || "Gagal memperbarui email.",
                "error"
            );

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Simpan Perubahan Email";
        }
    }

    // Kompatibilitas tombol form password profil -> arahkan ke tombol kirim tautan email
    const formPassProfil = document.getElementById("formPasswordProfil");
    if (formPassProfil) {
        formPassProfil.addEventListener("submit", function (e) {
            e.preventDefault();
            const reqBtn = document.getElementById("requestPasswordButton");
            if (reqBtn) {
                reqBtn.click();
            }
        });
    }

    // Kompatibilitas jika halaman masih menggunakan elemen navbar lama.
    const welcomeText = document.getElementById("welcomeText");
    const logoutButton = document.getElementById("logoutButton");

    if (welcomeText && !document.getElementById("sidebarUserEmail")) {
        welcomeText.textContent =
            "Halo, " + (user.nama || "pengguna") + ".";
    }

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            logout();
        });
    }

    // Event form email.
    if (form) {
        form.addEventListener("submit", submitEmail);
    }

    // Memuat informasi profil.
    loadProfil();

})();
