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

    const DEFAULT_USER_SVG_LG = '<svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    const DEFAULT_USER_SVG_SM = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

    function toggleDeleteFotoButton(hasPhoto) {
        const btnDel = document.getElementById("btnHapusFotoProfil");
        if (btnDel) {
            btnDel.classList.toggle("d-none", !hasPhoto);
        }
    }

    function resetFotoProfilUI() {
        document.querySelectorAll(".lms-profile-avatar-large").forEach(function (box) {
            const badge = box.querySelector(".lms-profile-camera-badge");
            Array.from(box.children).forEach(function (ch) {
                if (ch !== badge) ch.remove();
            });
            box.insertAdjacentHTML("afterbegin", DEFAULT_USER_SVG_LG);
        });

        document.querySelectorAll(".lms-sidebar-avatar, .lms-topbar-avatar").forEach(function (box) {
            box.innerHTML = DEFAULT_USER_SVG_SM;
        });

        document.querySelectorAll(".col-lg-4 .lms-data-card .rounded-circle").forEach(function (box) {
            box.innerHTML = '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
        });

        const previewImg = document.getElementById("avatarPreviewImg");
        const previewDefault = document.getElementById("avatarPreviewDefault");
        if (previewImg) {
            previewImg.src = "";
            previewImg.style.display = "none";
        }
        if (previewDefault) previewDefault.style.display = "block";
        if (typeof window.syncLmsUserCache === "function") {
            window.syncLmsUserCache({ foto_profil: null });
        } else {
            try {
                const raw = sessionStorage.getItem("lms_user") || localStorage.getItem("lms_user");
                if (raw) {
                    const parsed = JSON.parse(raw);
                    parsed.foto_profil = null;
                    const updatedStr = JSON.stringify(parsed);
                    sessionStorage.setItem("lms_user", updatedStr);
                    localStorage.setItem("lms_user", updatedStr);
                }
            } catch (e) {}
        }
        toggleDeleteFotoButton(false);
    }

    function applyFotoProfilUI(fotoUrl) {
        if (!fotoUrl) {
            resetFotoProfilUI();
            return;
        }
        if (typeof window.syncLmsUserCache === "function") {
            window.syncLmsUserCache({ foto_profil: fotoUrl });
        } else {
            try {
                const raw = sessionStorage.getItem("lms_user") || localStorage.getItem("lms_user");
                if (raw) {
                    const parsed = JSON.parse(raw);
                    parsed.foto_profil = fotoUrl;
                    const updatedStr = JSON.stringify(parsed);
                    sessionStorage.setItem("lms_user", updatedStr);
                    localStorage.setItem("lms_user", updatedStr);
                }
            } catch (e) {}
        }
        const baseUrl = (typeof window.resolveLmsFotoUrl === "function")
            ? window.resolveLmsFotoUrl(fotoUrl)
            : fotoUrl;
        const resolvedUrl = baseUrl + (baseUrl.indexOf("?") === -1 ? "?t=" : "&t=") + Date.now();

        // Hero avatar: pertahankan camera badge bila ada tanpa memotong badge
        document.querySelectorAll(".lms-profile-avatar-large").forEach(function (box) {
            const badge = box.querySelector(".lms-profile-camera-badge");
            box.style.position = "relative";
            box.style.overflow = "visible";
            Array.from(box.children).forEach(function (ch) {
                if (ch !== badge) ch.remove();
            });
            const img = document.createElement("img");
            img.src = resolvedUrl;
            img.alt = "Foto Profil";
            img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;";
            box.prepend(img);
        });

        // Preview card kanan (Foto Profil) + sidebar avatar + topbar avatar
        const smallTargets = document.querySelectorAll(".lms-sidebar-avatar, .lms-topbar-avatar, .col-lg-4 .lms-data-card .rounded-circle");
        smallTargets.forEach(function (box) {
            box.style.overflow = "hidden";
            box.innerHTML = '<img src="' + resolvedUrl + '" alt="Foto Profil" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;">';
        });
        toggleDeleteFotoButton(true);
    }

    async function deleteFotoProfil() {
        if (!window.confirm("Hapus foto profil saat ini?")) return;
        const btnDel = document.getElementById("btnHapusFotoProfil");
        if (btnDel) btnDel.disabled = true;
        try {
            const res = await apiRequest("../../backend/api/profil/delete_foto.php", {
                method: "POST",
                body: {}
            });
            resetFotoProfilUI();
            showMessage((res && res.message) || "Foto profil berhasil dihapus.", "success");
        } catch (err) {
            showMessage(err.message || "Gagal menghapus foto profil.", "error");
        } finally {
            if (btnDel) btnDel.disabled = false;
        }
    }

    async function uploadFotoFile(file) {
        if (!file) return null;
        const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        const hasValidExt = /\.(jpe?g|png|webp)$/i.test(file.name || "");
        if ((file.type && validTypes.indexOf(file.type) === -1) || (!file.type && !hasValidExt)) {
            showMessage("Format foto harus JPG, PNG, atau WEBP.", "error");
            return null;
        }
        if (file.size > 2 * 1024 * 1024) {
            showMessage("Ukuran foto maksimal 2 MB.", "error");
            return null;
        }
        const fd = new FormData();
        fd.append("foto", file);
        const uploadUrl = (typeof API_BASE_URL !== "undefined" && API_BASE_URL)
            ? (API_BASE_URL + "/backend/api/profil/upload_foto.php")
            : "../../backend/api/profil/upload_foto.php";
        const resp = await fetch(uploadUrl, {
            method: "POST",
            credentials: "include",
            body: fd,
        });
        let data;
        try {
            data = await resp.json();
        } catch (e) {
            throw new Error("Respons server tidak valid saat mengunggah foto.");
        }
        if (!resp.ok || !data.success) {
            throw new Error((data && data.message) || "Gagal mengunggah foto profil.");
        }
        if (data.data && data.data.foto_profil) {
            applyFotoProfilUI(data.data.foto_profil);
        }
        showMessage((data && data.message) || "Foto profil berhasil diperbarui.", "success");
        return data;
    }

    function initUnifiedFotoProfil() {
        const avatarBox = document.querySelector(".lms-profile-avatar-large");
        if (!avatarBox) return;

        let fileInput = document.getElementById("inputFotoProfilUnified");
        if (!fileInput) {
            fileInput = document.createElement("input");
            fileInput.type = "file";
            fileInput.id = "inputFotoProfilUnified";
            fileInput.accept = "image/jpeg,image/png,image/webp";
            fileInput.className = "d-none";
            document.body.appendChild(fileInput);
        }

        fileInput.addEventListener("change", async function () {
            const f = fileInput.files && fileInput.files[0];
            if (!f) return;
            try {
                await uploadFotoFile(f);
            } catch (err) {
                showMessage(err.message || "Gagal mengunggah foto.", "error");
            } finally {
                fileInput.value = "";
            }
        });

        function ensureDeleteBtn(anchorEl, extraClass) {
            if (!anchorEl || document.getElementById("btnHapusFotoProfil")) return;
            const btnDel = document.createElement("button");
            btnDel.type = "button";
            btnDel.id = "btnHapusFotoProfil";
            btnDel.className = "btn btn-sm d-none " + (extraClass || "btn-outline-danger");
            btnDel.textContent = "Hapus Foto";
            btnDel.addEventListener("click", deleteFotoProfil);
            anchorEl.insertAdjacentElement("afterend", btnDel);
        }

        // 1. Jika halaman memiliki modal Siswa (#modalUbahFoto + #inputFotoProfil + #btnSimpanFoto)
        const modalSiswaEl = document.getElementById("modalUbahFoto");
        const inputSiswaFoto = document.getElementById("inputFotoProfil");
        const btnSimpanSiswaFoto = document.getElementById("btnSimpanFoto");
        const previewImg = document.getElementById("avatarPreviewImg");
        const previewDefault = document.getElementById("avatarPreviewDefault");
        const rightCardBtnSiswa = document.querySelector(".col-lg-4 .lms-data-card button");

        if (modalSiswaEl && inputSiswaFoto && btnSimpanSiswaFoto) {
            ensureDeleteBtn(rightCardBtnSiswa, "btn-outline-danger fw-semibold px-3 py-1 mb-2");
            inputSiswaFoto.setAttribute("accept", "image/png, image/jpeg, image/jpg, image/webp");
            inputSiswaFoto.addEventListener("change", function () {
                const f = inputSiswaFoto.files && inputSiswaFoto.files[0];
                if (f && previewImg) {
                    const reader = new FileReader();
                    reader.onload = function (ev) {
                        previewImg.src = ev.target.result;
                        previewImg.style.display = "block";
                        if (previewDefault) previewDefault.style.display = "none";
                    };
                    reader.readAsDataURL(f);
                }
            });

            btnSimpanSiswaFoto.addEventListener("click", async function () {
                const f = inputSiswaFoto.files && inputSiswaFoto.files[0];
                if (!f) {
                    showMessage("Silakan pilih berkas gambar terlebih dahulu.", "error");
                    return;
                }
                const origTxt = btnSimpanSiswaFoto.textContent;
                btnSimpanSiswaFoto.disabled = true;
                btnSimpanSiswaFoto.textContent = "Menyimpan...";
                try {
                    await uploadFotoFile(f);
                    inputSiswaFoto.value = "";
                    if (typeof bootstrap !== "undefined" && bootstrap.Modal) {
                        bootstrap.Modal.getOrCreateInstance(modalSiswaEl).hide();
                    }
                } catch (err) {
                    showMessage(err.message || "Gagal menyimpan foto profil.", "error");
                } finally {
                    btnSimpanSiswaFoto.disabled = false;
                    btnSimpanSiswaFoto.textContent = origTxt;
                }
            });

            avatarBox.style.cursor = "pointer";
            avatarBox.title = "Klik untuk ubah atau hapus foto profil";
            avatarBox.addEventListener("click", function () {
                if (typeof bootstrap !== "undefined" && bootstrap.Modal) {
                    bootstrap.Modal.getOrCreateInstance(modalSiswaEl).show();
                } else {
                    fileInput.click();
                }
            });
            return;
        }

        // 2. Pengajar: sudah punya tombol "Ubah Foto" di kartu kanan & camera badge -> ikat tanpa menambah tombol ganda!
        const cameraBadge = document.querySelector(".lms-profile-camera-badge");
        const rightCardBtn = document.querySelector(".col-lg-4 .lms-data-card button");
        if (cameraBadge) {
            cameraBadge.style.cursor = "pointer";
            cameraBadge.addEventListener("click", function (e) {
                e.preventDefault();
                e.stopPropagation();
                fileInput.click();
            });
        }
        if (rightCardBtn) {
            ensureDeleteBtn(rightCardBtn, "btn-outline-danger fw-semibold px-3 py-1 mb-2");
            rightCardBtn.addEventListener("click", function (e) {
                e.preventDefault();
                fileInput.click();
            });
            avatarBox.style.cursor = "pointer";
            avatarBox.addEventListener("click", function () {
                fileInput.click();
            });
            return;
        }

        // 3. Admin (tanpa kotak/tombol Ubah Foto): ganti foto langsung lewat klik avatar atau ikon kamera biru
        const infoBlock = document.querySelector(".lms-profile-info-block");
        if (infoBlock && !document.getElementById("btnHapusFotoProfil")) {
            const delLink = document.createElement("button");
            delLink.type = "button";
            delLink.id = "btnHapusFotoProfil";
            delLink.className = "btn btn-link btn-sm text-danger p-0 mt-2 d-none text-decoration-none fw-semibold";
            delLink.textContent = "Hapus Foto Profil";
            delLink.addEventListener("click", deleteFotoProfil);
            infoBlock.appendChild(delLink);
        }
        avatarBox.style.cursor = "pointer";
        avatarBox.title = "Klik foto untuk mengganti foto profil";
        avatarBox.addEventListener("click", function () {
            fileInput.click();
        });
    }

    if (form) {
        form.addEventListener("submit", submitEmail);
    }

    initUnifiedFotoProfil();
    loadProfil().then(function () {
        apiRequest(API.get, { method: "GET" }).then(function (res) {
            if (res && res.data && res.data.foto_profil) {
                applyFotoProfilUI(res.data.foto_profil);
            }
        }).catch(function () {});
    });
})();
