/* =========================================================
   RISHI EXPENSE MANAGER      settings.js
   App Appearance, Colour & Install Helper
   ========================================================= */

(function () {
    "use strict";

    const SETTINGS_EXTRA_KEY = "rishi_expense_extra_settings_v2";

    const defaults = {
        fontColor: "#000000",
        accentColor: "#1683ff",
        fontScale: 1,
        blackFontMode: false
    };

    function loadExtraSettings() {
        try {
            const raw = localStorage.getItem(SETTINGS_EXTRA_KEY);
            return { ...defaults, ...(raw ? JSON.parse(raw) : {}) };
        } catch (_) {
            return { ...defaults };
        }
    }

    let extra = loadExtraSettings();

    function saveExtraSettings() {
        try {
            localStorage.setItem(SETTINGS_EXTRA_KEY, JSON.stringify(extra));
        } catch (_) {}
    }

    function applyExtraSettings() {
        const root = document.documentElement;
        const chosenAccent = extra.accentColor || "#1683ff";
        const chosenFont = extra.fontColor || "#000000";

        root.style.setProperty("--rishi-accent", chosenAccent);
        root.style.setProperty("--accent", chosenAccent);
        root.style.setProperty("--rishi-font-color", chosenFont);
        root.style.setProperty("--font-scale", String(extra.fontScale || 1));

        document.body.classList.toggle("rishi-black-text", Boolean(extra.blackFontMode));

        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.content = chosenAccent;
        }

        const fontPicker = document.getElementById("appFontColorPicker");
        if (fontPicker) fontPicker.value = chosenFont;

        const accentPicker = document.getElementById("appAccentColorPicker");
        if (accentPicker) accentPicker.value = chosenAccent;
    }

    function bindSettingsControls() {
        const fontPicker = document.getElementById("appFontColorPicker");
        const resetFontBtn = document.getElementById("resetFontColorBtn");
        const accentPicker = document.getElementById("appAccentColorPicker");

        if (fontPicker) {
            fontPicker.addEventListener("input", e => {
                const picked = e.target.value;
                extra.fontColor = picked;
                extra.blackFontMode = picked.toLowerCase() === "#000000";
                saveExtraSettings();
                applyExtraSettings();
            });
        }

        if (resetFontBtn) {
            resetFontBtn.addEventListener("click", () => {
                extra.fontColor = "#000000";
                extra.blackFontMode = true;
                saveExtraSettings();
                applyExtraSettings();
            });
        }

        if (accentPicker) {
            accentPicker.addEventListener("input", e => {
                extra.accentColor = e.target.value;
                saveExtraSettings();
                applyExtraSettings();
            });
        }
    }

    window.RishiSettings = {
        get: () => ({ ...extra }),
        set: patch => {
            extra = { ...extra, ...patch };
            saveExtraSettings();
            applyExtraSettings();
        },
        reset: () => {
            extra = { ...defaults };
            saveExtraSettings();
            applyExtraSettings();
        }
    };

    document.addEventListener("DOMContentLoaded", () => {
        applyExtraSettings();
        bindSettingsControls();
    });
})();
