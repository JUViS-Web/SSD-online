import { initializeAuth, logoutAuth, refreshAuthSession } from "./auth.js?v=20261204-3";
import { openProtocolForm } from "./protocol.js?v=20261204-5";

const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const protocolSection = document.getElementById("protocolSection");
const logoutButton = document.getElementById("logoutButton");
const signedInAs = document.getElementById("signedInAs");
const newProtocolButton = document.getElementById("newProtocolButton");

let idleTimer;
let lastSessionCheck = 0;
let sessionCheckRunning = false;

function showDashboard(member) {
    authSection.hidden = true;
    dashboard.hidden = false;
    protocolSection.hidden = true;
    signedInAs.textContent = member?.display_name
        ? `Angemeldet als ${member.display_name}`
        : "Angemeldet";

    lastSessionCheck = Date.now();
    resetIdleTimer();
}

function showLogin() {
    window.clearTimeout(idleTimer);
    dashboard.hidden = true;
    protocolSection.hidden = true;
    authSection.hidden = false;
    initializeAuth(authSection, showDashboard);
}

async function endSession() {
    await logoutAuth();
    showLogin();
}

function resetIdleTimer() {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(endSession, 10 * 60 * 1000);
}

["pointerdown", "keydown", "touchstart"].forEach((eventName) => {
    document.addEventListener(eventName, () => {
        if (dashboard.hidden) return;
        resetIdleTimer();

        const now = Date.now();
        if (now - lastSessionCheck < 4 * 60 * 1000 || sessionCheckRunning) return;

        sessionCheckRunning = true;
        refreshAuthSession()
            .then(() => { lastSessionCheck = Date.now(); })
            .catch(endSession)
            .finally(() => { sessionCheckRunning = false; });
    }, { passive: true });
});

logoutButton.addEventListener("click", endSession);

newProtocolButton.addEventListener("click", () => {
    dashboard.hidden = true;
    protocolSection.hidden = false;
    openProtocolForm(protocolSection, () => { protocolSection.hidden = true; dashboard.hidden = false; });
});

dashboard.hidden = true;
protocolSection.hidden = true;
authSection.hidden = false;

initializeAuth(authSection, showDashboard);
