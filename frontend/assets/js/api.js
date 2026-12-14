/*
================================================================================
LOKASI FILE : frontend/assets/js/api.js
GUNA FILE   : Helper generik untuk memanggil API backend secara same-origin.
              - Menyeragamkan fetch (JSON + credentials cookie session)
              - Mendukung akses dari localhost, 127.0.0.1, port kustom, maupun hosting
              - Menangani error jaringan, sesi kedaluwarsa (401), & response non-JSON
================================================================================
*/

function resolveApiBaseUrl() {
    if (typeof window !== "undefined" && window.location) {
        const pathname = window.location.pathname || "";
        const frontendIdx = pathname.indexOf("/frontend/");
        if (frontendIdx !== -1) {
            return window.location.origin + pathname.substring(0, frontendIdx);
        }
    }
    return "";
}

const API_BASE_URL = resolveApiBaseUrl();

function resolveBackendApiUrl(url) {
    if (typeof url !== "string") return url;
    const apiPathIndex = url.indexOf("/backend/api/");
    if (apiPathIndex !== -1 && API_BASE_URL !== "") {
        return `${API_BASE_URL}${url.substring(apiPathIndex)}`;
    }
    return url;
}

if (typeof window !== "undefined") {
    window.resolveBackendApiUrl = resolveBackendApiUrl;
}

/**
 * Melakukan request ke API backend.
 * @param {string} url        Path relatif ke endpoint, contoh: "../../backend/api/auth/login.php"
 * @param {object} options    Opsi fetch standar + body object (akan di-JSON.stringify)
 * @returns {Promise<object>} Response JSON dari server
 */
async function apiRequest(url, options = {}) {
    const apiUrl = resolveBackendApiUrl(url);

    const config = {
        method: options.method || "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            ...(options.headers || {})
        }
    };

    if (options.body && typeof options.body === "object") {
        config.body = JSON.stringify(options.body);
    }

    let response;
    try {
        response = await fetch(apiUrl, config);
    } catch (networkError) {
        throw new Error("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
    }

    const rawText = await response.text();
    let data;
    try {
        data = rawText ? JSON.parse(rawText) : {};
    } catch (parseError) {
        throw new Error("Respons server tidak valid (bukan JSON). Coba muat ulang halaman.");
    }

    if (!response.ok) {
        const isAuthEndpoint = url.indexOf("/auth/login.php") !== -1 ||
            url.indexOf("/auth/forgot_password.php") !== -1 ||
            url.indexOf("/auth/reset_password.php") !== -1;

        if (response.status === 401 && !isAuthEndpoint && typeof window !== "undefined") {
            try {
                sessionStorage.removeItem("lms_user");
                localStorage.removeItem("lms_user");
            } catch (e) {
                // abaikan
            }
            const path = window.location.pathname || "";
            if (path.indexOf("/login.html") === -1) {
                window.location.href = path.indexOf("/frontend/") !== -1 &&
                    (path.indexOf("/admin/") !== -1 || path.indexOf("/pengajar/") !== -1 || path.indexOf("/siswa/") !== -1)
                    ? "../login.html"
                    : "login.html";
            }
        }

        const message = (data && data.message) ? data.message : "Terjadi kesalahan pada server.";
        const error = new Error(message);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}
