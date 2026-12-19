/* =========================================================
   RISHI EXPENSE MANAGER      settings.js
   App Appearance & Settings Controller
   ========================================================= */

(function () {
    "use strict";

    const SETTINGS_EXTRA_KEY = "rishi_expense_extra_settings_v8";

    const defaults = {
        fontColor: "#f4fbff",
        accentColor: "#1683ff",
        fontScale: 1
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
        root.style.setProperty("--rishi-font-color", extra.fontColor || "inherit");
        root.style.setProperty("--rishi-accent", extra.accentColor || "#1683ff");
        root.style.setProperty("--font-scale", String(extra.fontScale || 1));

        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme && extra.accentColor) {
            metaTheme.content = extra.accentColor;
        }

        const fontPicker = document.getElementById("appFontColorPicker");
        if (fontPicker && extra.fontColor) {
            fontPicker.value = extra.fontColor;
        }

        const accentPicker = document.getElementById("appAccentColorPicker");
        if (accentPicker && extra.accentColor) {
            accentPicker.value = extra.accentColor;
        }
    }

    function bindSettingsControls() {
        const fontPicker = document.getElementById("appFontColorPicker");
        const resetFontBtn = document.getElementById("resetFontColorBtn");
        const accentPicker = document.getElementById("appAccentColorPicker");

        if (fontPicker) {
            fontPicker.addEventListener("input", e => {
                extra.fontColor = e.target.value;
                saveExtraSettings();
                applyExtraSettings();
            });
        }

        if (resetFontBtn) {
            resetFontBtn.addEventListener("click", () => {
                extra.fontColor = defaults.fontColor;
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
