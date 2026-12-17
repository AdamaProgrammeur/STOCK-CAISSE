(function () {
    "use strict";

    const data = document.getElementById("trialNoticeData");
    const storageKey = "maCaveTrialAlertState";

    if (!data) {
        try {
            localStorage.removeItem(storageKey);
        } catch (_) {
            // Storage may be unavailable in a private browser session.
        }
        return;
    }

    const startedAt = data.dataset.startedAt;
    const expiresAt = new Date(data.dataset.expiresAt).getTime();
    const trialKey = `${storageKey}:${startedAt}`;
    const toastElement = document.getElementById("trialNoticeToast");
    const toastText = document.getElementById("trialNoticeText");
    let expirationReloadStarted = false;
    let memoryState = null;

    function readState() {
        try {
            const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
            if (stored && stored.trialKey === trialKey) return stored;
            return memoryState;
        } catch (_) {
            return memoryState;
        }
    }

    function saveLastAlert(timestamp) {
        memoryState = { trialKey, lastAlertAt: timestamp };
        try {
            localStorage.setItem(storageKey, JSON.stringify(memoryState));
        } catch (_) {
            // Alerts still work for the current page when storage is unavailable.
        }
    }

    function remainingText(milliseconds) {
        const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        if (hours && minutes) return `${hours} h ${minutes} min`;
        if (hours) return `${hours} h`;
        return `${minutes} min`;
    }

    function showToast(message, danger) {
        if (!toastElement || !toastText || !window.bootstrap) return;
        toastText.textContent = message;
        toastElement.classList.toggle("text-bg-danger", Boolean(danger));
        toastElement.classList.toggle("text-bg-warning", !danger);
        bootstrap.Toast.getOrCreateInstance(toastElement, { autohide: true, delay: 9000 }).show();
    }

    function checkTrial() {
        const now = Date.now();
        const remaining = expiresAt - now;

        if (remaining <= 0) {
            if (!expirationReloadStarted) {
                expirationReloadStarted = true;
                showToast("L’essai est terminé. L’accès au logiciel va être bloqué.", true);
                window.setTimeout(() => window.location.reload(), 9000);
            }
            return;
        }

        const state = readState();
        if (!state) {
            showToast(`L’essai de 3 jours a commencé. Temps restant : ${remainingText(remaining)}.`);
            saveLastAlert(now);
            return;
        }

        const interval = remaining <= 3 * 60 * 60 * 1000
            ? 15 * 60 * 1000
            : 30 * 60 * 1000;
        if (now - Number(state.lastAlertAt || 0) >= interval) {
            showToast(`Rappel : il reste ${remainingText(remaining)} d’essai.`);
            saveLastAlert(now);
        }
    }

    checkTrial();
    window.setInterval(checkTrial, 15000);
})();
