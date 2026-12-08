/*
================================================================================
LOKASI FILE : frontend/assets/js/hybrid-search.js
GUNA FILE   : Komponen Hybrid Search (ketik manual + rekomendasi HTML5 <datalist>)
              terhubung ke GET ../../backend/api/common/suggest.php.
              Murni Vanilla JS tanpa pustaka eksternal.
================================================================================
*/

const HybridSearch = (function () {
    "use strict";

    const SUGGEST_API = "../../backend/api/common/suggest.php";
    const MIN_CHARS = 2;
    const DEBOUNCE_MS = 220;

    function attach(options) {
        const opts = options || {};
        const inputEl = opts.inputEl;
        const datalistEl = opts.datalistId ? document.getElementById(opts.datalistId) : null;
        const buttonEl = opts.buttonEl || null;
        const onSearch = typeof opts.onSearch === "function" ? opts.onSearch : function () {};
        const resolveType = typeof opts.getType === "function"
            ? opts.getType
            : function () { return opts.type || "materi"; };

        if (!inputEl) return;

        let debounceTimer = null;

        async function fetchSuggestions(keyword) {
            if (!datalistEl) return;
            if (keyword.length < MIN_CHARS) {
                datalistEl.innerHTML = "";
                return;
            }
            try {
                const type = resolveType();
                const url = SUGGEST_API + "?type=" + encodeURIComponent(type) + "&q=" + encodeURIComponent(keyword);
                const res = await apiRequest(url, { method: "GET" });
                const items = (res && Array.isArray(res.data)) ? res.data : [];

                datalistEl.innerHTML = "";
                items.forEach(function (item) {
                    const opt = document.createElement("option");
                    opt.value = item.label || "";
                    if (item.sub) {
                        opt.label = item.label + " — " + item.sub;
                    }
                    datalistEl.appendChild(opt);
                });
            } catch (e) {
                // Abaikan error jaringan sesaat saat mengetik
            }
        }

        inputEl.addEventListener("input", function () {
            const val = inputEl.value.trim();
            if (debounceTimer) clearTimeout(debounceTimer);
            debounceTimer = setTimeout(function () {
                fetchSuggestions(val);
            }, DEBOUNCE_MS);
        });

        inputEl.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                onSearch(inputEl.value.trim());
            }
        });

        if (buttonEl) {
            buttonEl.addEventListener("click", function () {
                onSearch(inputEl.value.trim());
            });
        }
    }

    return {
        attach: attach
    };
})();
