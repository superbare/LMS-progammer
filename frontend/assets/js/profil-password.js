/*
================================================================================
LOKASI FILE : frontend/assets/js/profil-password.js
GUNA FILE   : Logika ubah password bersama untuk Admin, Pengajar, dan Siswa:
              1. Ganti password langsung dengan validasi password lama
                 (POST ../../backend/api/profil/change_password.php)
              2. Permintaan tautan reset password via email
                 (POST ../../backend/api/profil/request_password_change.php)
              Bergantung pada: api.js, auth.js.
================================================================================
*/

(function () {
    "use strict";

    const API_REQUEST = "../../backend/api/profil/request_password_change.php";
    const API_DIRECT  = "../../backend/api/profil/change_password.php";
    const COOLDOWN_SECONDS = 60;
    const BUTTON_LABEL = "Kirim Tautan ke Email Saya";
    const PASSWORD_MIN_LEN = 8;

    function showFeedback(el, text, type) {
        if (!el) return;
        el.hidden = false;
        el.classList.remove("d-none", "alert-danger", "alert-success");
        el.textContent = text;
        if (type === "success") {
            el.classList.add("alert-success");
            el.style.background = "#e8f8e8";
            el.style.borderColor = "#2e7d32";
            el.style.color = "#1b5e20";
        } else {
            el.classList.add("alert-danger");
            el.style.background = "#fdecea";
            el.style.borderColor = "#c62828";
            el.style.color = "#b71c1c";
        }
    }

    function hideFeedback(el) {
        if (!el) return;
        el.hidden = true;
        el.classList.add("d-none");
        el.textContent = "";
    }

    // 1. Handler tombol "Kirim Tautan Reset ke Email"
    const messageEl = document.getElementById("passwordMessage");
    const requestBtn = document.getElementById("requestPasswordButton");

    if (requestBtn) {
        const startCooldown = function () {
            let remaining = COOLDOWN_SECONDS;
            requestBtn.disabled = true;
            requestBtn.textContent = "Kirim ulang dalam " + remaining + " detik";

            const timer = setInterval(function () {
                remaining -= 1;
                if (remaining <= 0) {
                    clearInterval(timer);
                    requestBtn.disabled = false;
                    requestBtn.textContent = BUTTON_LABEL;
                    return;
                }
                requestBtn.textContent = "Kirim ulang dalam " + remaining + " detik";
            }, 1000);
        };

        requestBtn.addEventListener("click", async function () {
            hideFeedback(messageEl);
            requestBtn.disabled = true;
            requestBtn.textContent = "Mengirim...";

            try {
                const result = await apiRequest(API_REQUEST, { method: "POST", body: {} });
                showFeedback(messageEl, result.message || "Tautan ganti password telah dikirim ke email Anda.", "success");
                startCooldown();
            } catch (error) {
                showFeedback(messageEl, error.message || "Gagal meminta tautan ganti password.", "error");
                requestBtn.disabled = false;
                requestBtn.textContent = BUTTON_LABEL;
            }
        });
    }

    // 2. Handler form "Ubah Password Langsung" (#directChangePasswordForm atau #formUbahPassword)
    const directForm = document.getElementById("directChangePasswordForm") || document.getElementById("formUbahPassword");
    if (directForm) {
        const roleAttr = document.body.getAttribute("data-role");
        if (roleAttr && typeof requireAuth === "function") {
            if (!requireAuth(roleAttr)) return;
        }

        const alertEl = document.getElementById("passwordAlert") || messageEl;
        const oldInput = document.getElementById("passwordLama");
        const newInput = document.getElementById("passwordBaru");
        const confInput = document.getElementById("konfirmasiPassword");
        const submitBtn = document.getElementById("btnSubmitPassword") || directForm.querySelector('button[type="submit"]');

        // Toggle tampilkan / sembunyikan password
        directForm.querySelectorAll(".lms-password-toggle-btn").forEach(function (toggleBtn) {
            toggleBtn.addEventListener("click", function () {
                const targetId = toggleBtn.getAttribute("data-target");
                const input = targetId ? document.getElementById(targetId) : null;
                if (!input) return;
                input.type = input.type === "password" ? "text" : "password";
            });
        });

        directForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            hideFeedback(alertEl);

            const passwordLama = oldInput ? oldInput.value : "";
            const passwordBaru = newInput ? newInput.value : "";
            const konfirmasi = confInput ? confInput.value : "";

            if (!passwordLama || !passwordBaru || !konfirmasi) {
                showFeedback(alertEl, "Password lama, password baru, dan konfirmasi wajib diisi.", "error");
                return;
            }
            if (passwordBaru.length < PASSWORD_MIN_LEN) {
                showFeedback(alertEl, "Password baru minimal " + PASSWORD_MIN_LEN + " karakter.", "error");
                return;
            }
            if (passwordBaru !== konfirmasi) {
                showFeedback(alertEl, "Konfirmasi password baru tidak cocok.", "error");
                return;
            }

            const idleLabel = submitBtn ? submitBtn.textContent : "Ubah Password";
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Menyimpan...";
            }

            try {
                const res = await apiRequest(API_DIRECT, {
                    method: "POST",
                    body: {
                        password_lama: passwordLama,
                        password_baru: passwordBaru,
                        konfirmasi_password: konfirmasi
                    }
                });
                showFeedback(alertEl, res.message || "Password berhasil diperbarui.", "success");
                directForm.reset();
            } catch (error) {
                showFeedback(alertEl, error.message || "Gagal memperbarui password.", "error");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = idleLabel;
                }
            }
        });
    }
})();
