/*
================================================================================
LOKASI FILE : frontend/assets/js/pengajar-common.js
GUNA FILE   : Helper bersama halaman pengajar.
              - Proteksi role, sinkronisasi profil pengajar aktif, logout
              - Util UI (pesan kompatibel Bootstrap .d-none & hidden, escape, select)
              - Cache & deduplikasi permintaan daftar kelas pengajar
================================================================================
*/

const PengajarCommon = (function () {
    "use strict";

    const API_KELAS_LIST = "../../backend/api/pengajar/kelas/list.php";
    const API_PROFIL_GET = "../../backend/api/profil/get.php";

    let cachedKelas = [];
    let kelasLoadedOnce = false;
    let inFlightKelasPromise = null;

    function applyTeacherChrome(user) {
        if (!user) return;
        const welcomeEl = document.getElementById("welcomeText");
        if (welcomeEl) {
            welcomeEl.textContent = user.nama || "Pengajar";
        }
        if (typeof window.applyLmsAvatarUI === "function" && Object.prototype.hasOwnProperty.call(user, "foto_profil")) {
            window.applyLmsAvatarUI(user.foto_profil || null);
        }
    }

    async function hydrateTeacherProfile(cachedUser) {
        if (typeof apiRequest !== "function") return;
        try {
            const res = await apiRequest(API_PROFIL_GET, { method: "GET" });
            if (res && res.data) {
                if (res.data.role && res.data.role !== "pengajar") {
                    logout();
                    return;
                }
                const updated = {
                    ...cachedUser,
                    id: res.data.id || cachedUser.id,
                    nama: res.data.nama || cachedUser.nama,
                    email: res.data.email || null,
                    kode: res.data.kode || cachedUser.kode || null,
                    foto_profil: res.data.foto_profil || null,
                    role: "pengajar"
                };
                try {
                    const serialized = JSON.stringify(updated);
                    sessionStorage.setItem("lms_user", serialized);
                    localStorage.setItem("lms_user", serialized);
                } catch (e) {
                    // abaikan
                }
                applyTeacherChrome(updated);
            }
        } catch (err) {
            // ditangani apiRequest bila 401
        }
    }

    function initPage() {
        const user = requireAuth("pengajar");
        if (!user) return null;

        applyTeacherChrome(user);

        const logoutBtn = document.getElementById("logoutButton");
        if (logoutBtn && !logoutBtn.dataset.boundLogout) {
            logoutBtn.dataset.boundLogout = "1";
            logoutBtn.addEventListener("click", function () {
                logout();
            });
        }

        hydrateTeacherProfile(user);
        return user;
    }

    function showMessage(elementId, text, type) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.hidden = false;
        el.classList.remove("d-none", "alert-success", "alert-danger");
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

    function hideMessage(elementId) {
        const el = document.getElementById(elementId);
        if (!el) return;
        el.hidden = true;
        if (el.classList.contains("alert")) {
            el.classList.add("d-none");
        }
        el.textContent = "";
    }

    function setButtonLoading(button, isLoading, labelIdle) {
        if (!button) return;
        button.disabled = isLoading;
        button.textContent = isLoading ? "Memproses..." : labelIdle;
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text == null ? "" : String(text);
        return div.innerHTML;
    }

    function fillSelect(selectId, items, valueKey, labelFn, selectedValue) {
        const select = document.getElementById(selectId);
        if (!select) return;

        select.disabled = false;

        if (!items || items.length === 0) {
            select.innerHTML = '<option value="">-- Belum ada kelas yang diampu --</option>';
            return;
        }

        let html = '<option value="">-- Pilih Kelas --</option>';
        items.forEach(function (item) {
            const value = item[valueKey];
            const selected = (selectedValue != null && selectedValue !== "" && String(value) === String(selectedValue))
                ? " selected"
                : "";
            html += '<option value="' + escapeHtml(value) + '"' + selected + ">" +
                escapeHtml(labelFn(item)) + "</option>";
        });
        select.innerHTML = html;
    }

    async function ensureKelasLoaded(forceRefresh) {
        if (!forceRefresh && kelasLoadedOnce && cachedKelas.length > 0) {
            return cachedKelas;
        }
        if (!forceRefresh && inFlightKelasPromise) {
            return inFlightKelasPromise;
        }

        inFlightKelasPromise = (async function () {
            try {
                const result = await apiRequest(API_KELAS_LIST, { method: "GET" });
                cachedKelas = Array.isArray(result.data) ? result.data : [];
                kelasLoadedOnce = true;
            } catch (e) {
                cachedKelas = [];
                kelasLoadedOnce = false;
            } finally {
                inFlightKelasPromise = null;
            }
            return cachedKelas;
        })();

        return inFlightKelasPromise;
    }

    function getCachedKelas() {
        return cachedKelas;
    }

    function setCachedKelas(list) {
        cachedKelas = Array.isArray(list) ? list : [];
        kelasLoadedOnce = cachedKelas.length > 0;
    }

    /** "2026-10-15T14:30" atau "2026-10-15T14:30:00" → "2026-10-15 14:30:00" */
    function formatDateTimeLocal(value) {
        if (!value) return "";
        const normalized = String(value).trim().replace("T", " ");
        if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(normalized)) {
            return normalized;
        }
        if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(normalized)) {
            return normalized + ":00";
        }
        return normalized;
    }

    return {
        initPage: initPage,
        showMessage: showMessage,
        hideMessage: hideMessage,
        setButtonLoading: setButtonLoading,
        escapeHtml: escapeHtml,
        fillSelect: fillSelect,
        ensureKelasLoaded: ensureKelasLoaded,
        getCachedKelas: getCachedKelas,
        setCachedKelas: setCachedKelas,
        formatDateTimeLocal: formatDateTimeLocal,
        API_KELAS_LIST: API_KELAS_LIST
    };
})();
