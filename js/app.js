import { initializeAuth, logoutAuth } from "./auth.js";

const authSection = document.getElementById("authSection");
const dashboard = document.getElementById("dashboard");
const protocolSection = document.getElementById("protocolSection");
const logoutButton = document.getElementById("logoutButton");
const signedInAs = document.getElementById("signedInAs");

let idleTimer;

function showDashboard(member) {
    authSection.hidden = true;
    dashboard.hidden = false;
    protocolSection.hidden = true;
    signedInAs.textContent = member?.display_name
        ? `Angemeldet als ${member.display_name}`
        : "Angemeldet";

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
        if (!dashboard.hidden) resetIdleTimer();
    }, { passive: true });
});

logoutButton.addEventListener("click", endSession);

dashboard.hidden = true;
protocolSection.hidden = true;
authSection.hidden = false;

initializeAuth(authSection, showDashboard);
