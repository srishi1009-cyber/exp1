/* =========================================================
   RISHI EXPENSE MANAGER      voice-dj.js
   Rishi Voice DJ Assistant
   ========================================================= */

(function () {
    "use strict";

    const DJ_LANG_KEY = "rishi_expense_dj_lang_v1";
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    let djLang = "en-US";
    try {
        const savedLang = localStorage.getItem(DJ_LANG_KEY);
        if (savedLang) djLang = savedLang;
    } catch (_) {}

    let recognition = null;
    let isListening = false;

    function el(id) {
        return document.getElementById(id);
    }

    function updateLangButton() {
        const btn = el("rvdjLangToggle");
        if (btn) {
            btn.textContent = djLang === "ta-IN" ? "தமிழ் / EN" : "EN / தமிழ்";
        }
    }

    function openCard() {
        const card = el("rvdj-card");
        if (card) card.classList.add("open");
    }

    function closeCard() {
        const card = el("rvdj-card");
        if (card) card.classList.remove("open");
    }

    function speak(message) {
        const replyEl = el("rvdj-reply");
        if (replyEl) replyEl.textContent = message;
        openCard();

        if ("speechSynthesis" in window) {
            try {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(message);
                utterance.lang = /[\u0B80-\u0BFF]/.test(message) ? "ta-IN" : djLang;
                window.speechSynthesis.speak(utterance);
            } catch (_) {}
        }
    }

    function getAppStateSnapshot() {
        try {
            const raw = localStorage.getItem("rishi_expense_manager_v3");
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (_) {
            return null;
        }
    }

    function answerDoubt(rawQuestion) {
        const raw = String(rawQuestion || "").trim();
        if (!raw) return;

        const q = raw.toLowerCase();
        const isTa = djLang === "ta-IN" || /[\u0B80-\u0BFF]/.test(raw);
        const heardEl = el("rvdj-heard");
        if (heardEl) {
            heardEl.textContent = isTa ? `கேள்வி: "${raw}"` : `You asked: "${raw}"`;
        }

        if (/(chief\s*minister|cm\s*(of\s*)?(tamil\s*nadu|tn)?|முதலமைச்சர்|முதல்வர்)/i.test(raw)) {
            speak(
                isTa
                    ? "தமிழ்நாட்டின் முதலமைச்சர் சி. ஜோசப் விஜய்."
                    : "The Chief Minister of Tamil Nadu is C. Joseph Vijay."
            );
            return;
        }

        const appState = getAppStateSnapshot();
        const currency = appState?.settings?.currency || "₹";
        const txs = Array.isArray(appState?.transactions) ? appState.transactions : [];
        const income = txs.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount || 0), 0);
        const expense = txs.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount || 0), 0);
        const balance = Number(appState?.startingBalance || 0) + income - expense;

        if (/(balance|amount i have|starting|இருப்பு)/.test(q)) {
            speak(
                isTa
                    ? `தற்போதைய இருப்பு ${currency}${balance.toLocaleString("en-IN")}. வரவு ${currency}${income.toLocaleString("en-IN")}, செலவு ${currency}${expense.toLocaleString("en-IN")}.`
                    : `Your current balance is ${currency}${balance.toLocaleString("en-IN")}, with ${currency}${income.toLocaleString("en-IN")} income and ${currency}${expense.toLocaleString("en-IN")} expenses.`
            );
            return;
        }

        if (/(budget|limit|பட்ஜெட்)/.test(q)) {
            speak(
                isTa
                    ? "Budgets பிரிவில் வகை வாரியாக செலவு வரம்புகளை அமைத்து கண்காணிக்கலாம்."
                    : "Open Budgets in the sidebar to set category spending limits and track your usage progress bar."
            );
            return;
        }

        if (/(goal|saving|சேமிப்பு)/.test(q)) {
            speak(
                isTa
                    ? "Savings Goals பிரிவில் சேமிப்பு இலக்குகளை அமைத்து முன்னேற்றத்தை பார்க்கலாம்."
                    : "Open Savings Goals in the sidebar to set targets, add savings, and monitor completion."
            );
            return;
        }

        if (/(recurring|regular|மீண்டும்)/.test(q)) {
            speak(
                isTa
                    ? "Recurring Payments பிரிவில் வழக்கமான கட்டணங்களை எளிதாகப் பதிவு செய்யலாம்."
                    : "Open Recurring Payments in the sidebar to track regular bills and record them in one tap."
            );
            return;
        }

        if (/(report|pdf|csv|print|அறிக்கை)/.test(q)) {
            speak(
                isTa
                    ? "Reports பிரிவில் தேதி வரம்பைத் தேர்ந்தெடுத்து PDF, CSV அல்லது Print அறிக்கையை எடுக்கலாம்."
                    : "Open Reports in the sidebar to select a date range and export PDF, CSV, or print your report."
            );
            return;
        }

        if (/(backup|restore|delete|data|காப்பு)/.test(q)) {
            speak(
                isTa
                    ? "உங்கள் தரவு சாதனத்தில் சேமிக்கப்படுகிறது. Backup & Restore மூலம் JSON காப்பு எடுக்கலாம்."
                    : "Your data is stored locally on your device. Use Backup & Restore to download or restore a JSON backup."
            );
            return;
        }

        if (/(font|colour|color|theme|dark|currency|எழுத்து|நிறம்)/.test(q)) {
            speak(
                isTa
                    ? "Settings பிரிவில் நாணயம், Dark Mode மற்றும் முழு ஆப் எழுத்து நிறத்தை மாற்றலாம்."
                    : "Open Settings to change currency, Dark Mode, accent colour, or the whole app font colour."
            );
            return;
        }

        speak(
            isTa
                ? "செலவு இருப்பு, பட்ஜெட், சேமிப்பு இலக்குகள், அறிக்கைகள், காப்புப்பிரதி அல்லது பொதுவான கேள்விகள் குறித்து கேட்கலாம்."
                : "I can clarify your balance, budgets, savings goals, recurring payments, reports, backups, app settings, or general questions."
        );
    }

    function toggleVoiceInput() {
        openCard();

        if (!SpeechRec) {
            speak(
                djLang === "ta-IN"
                    ? "இந்த உலாவியில் குரல் உள்ளீடு இல்லை; கீழே கேள்வியை டைப் செய்யவும்."
                    : "Voice recognition is not supported in this browser; type your question below."
            );
            return;
        }

        if (isListening && recognition) {
            isListening = false;
            el("rvdj-widget")?.classList.remove("listening");
            try { recognition.abort(); } catch (_) {}
            return;
        }

        recognition = new SpeechRec();
        recognition.lang = djLang;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        recognition.onstart = () => {
            isListening = true;
            el("rvdj-widget")?.classList.add("listening");
            const heardEl = el("rvdj-heard");
            if (heardEl) heardEl.textContent = djLang === "ta-IN" ? "கேட்கிறேன்..." : "Listening...";
        };

        recognition.onresult = event => {
            const transcript = event.results?.[0]?.[0]?.transcript || "";
            answerDoubt(transcript);
        };

        recognition.onerror = () => {
            speak(
                djLang === "ta-IN"
                    ? "தெளிவாக கேட்கவில்லை; மீண்டும் முயற்சிக்கவும் அல்லது டைப் செய்யவும்."
                    : "Didn't catch that. Tap the mic again or type your question."
            );
        };

        recognition.onend = () => {
            isListening = false;
            el("rvdj-widget")?.classList.remove("listening");
        };

        try {
            recognition.start();
        } catch (_) {
            isListening = false;
            el("rvdj-widget")?.classList.remove("listening");
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        updateLangButton();

        el("rvdj-fab")?.addEventListener("click", toggleVoiceInput);
        el("rvdjClose")?.addEventListener("click", closeCard);

        el("rvdjLangToggle")?.addEventListener("click", () => {
            djLang = djLang === "ta-IN" ? "en-US" : "ta-IN";
            try { localStorage.setItem(DJ_LANG_KEY, djLang); } catch (_) {}
            updateLangButton();
            speak(
                djLang === "ta-IN"
                    ? "தமிழ் குரல் உதவியாளர் தயார்."
                    : "English Voice DJ ready."
            );
        });

        document.querySelectorAll(".rishi-chip[data-ask]").forEach(chip => {
            chip.addEventListener("click", () => answerDoubt(chip.dataset.ask));
        });

        el("rvdjForm")?.addEventListener("submit", event => {
            event.preventDefault();
            const input = el("rvdjInput");
            if (!input) return;
            const text = input.value.trim();
            if (!text) return;
            input.value = "";
            answerDoubt(text);
        });
    });

    window.RishiVoiceDJ = {
        ask: answerDoubt,
        speak
    };
})();
