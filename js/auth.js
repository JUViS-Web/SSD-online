import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase.js?v=20261204-2";

const AUTH_ENDPOINT = `${SUPABASE_URL}/functions/v1/ssd-auth`;
const SESSION_KEY = "ssd_session_token";

async function callAuth(payload) {
    const response = await fetch(AUTH_ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_ANON_KEY
        },
        body: JSON.stringify(payload)
    });

    let result = {};
    try {
        result = await response.json();
    } catch {
        throw new Error("Der Server hat eine ungültige Antwort gesendet.");
    }

    if (!response.ok) {
        const messages = {
            PIN_MUST_BE_FOUR_DIGITS: "Bitte gib eine vierstellige PIN ein.",
            INVALID_PIN: "Die PIN ist nicht korrekt.",
            PIN_TEMPORARILY_LOCKED: "Zu viele Fehlversuche. Die Anmeldung ist vorübergehend gesperrt.",
            SERVER_CONFIGURATION_ERROR: "Die Serverkonfiguration ist nicht vollständig.",
            LOGIN_UNAVAILABLE: "Die Anmeldung ist momentan nicht verfügbar.",
            SESSION_INVALID: "Deine Sitzung ist nicht mehr gültig.",
            SESSION_EXPIRED: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.",
            SESSION_CHECK_FAILED: "Die Sitzung konnte nicht geprüft werden."
        };
        throw new Error(messages[result.error] || "Die Anfrage konnte nicht verarbeitet werden.");
    }

    return result;
}

function renderLoginForm(container, onAuthenticated) {
    container.innerHTML = `
        <div class="pin-login">
            <div class="pin-login-heading">
                <div class="pin-shield" aria-hidden="true">+</div>
                <h2>Anmeldung</h2>
                <p>Administrator-PIN eingeben</p>
            </div>

            <form id="adminLoginForm" autocomplete="off">
                <div class="pin-display" aria-label="PIN-Eingabe">
                    <span class="pin-dot" data-pin-slot="0"></span>
                    <span class="pin-dot" data-pin-slot="1"></span>
                    <span class="pin-dot" data-pin-slot="2"></span>
                    <span class="pin-dot" data-pin-slot="3"></span>
                </div>
                <input id="adminLoginPin" name="pin" type="text"
                    inputmode="none" autocomplete="off" readonly
                    aria-label="Vierstellige PIN" tabindex="-1">

                <div class="pin-keypad" aria-label="Zifferntastatur">
                    <button type="button" class="pin-key" data-digit="1">1</button>
                    <button type="button" class="pin-key" data-digit="2">2</button>
                    <button type="button" class="pin-key" data-digit="3">3</button>
                    <button type="button" class="pin-key" data-digit="4">4</button>
                    <button type="button" class="pin-key" data-digit="5">5</button>
                    <button type="button" class="pin-key" data-digit="6">6</button>
                    <button type="button" class="pin-key" data-digit="7">7</button>
                    <button type="button" class="pin-key" data-digit="8">8</button>
                    <button type="button" class="pin-key" data-digit="9">9</button>
                    <button type="button" class="pin-key pin-key-function" id="pinClear">C</button>
                    <button type="button" class="pin-key" data-digit="0">0</button>
                    <button type="button" class="pin-key pin-key-function" id="pinBackspace" aria-label="Letzte Ziffer löschen">⌫</button>
                </div>

                <p id="adminLoginStatus" class="status-message" role="status" aria-live="polite"></p>
            </form>
            <p class="form-note pin-security-note">Nach fünf falschen Eingaben wird die Anmeldung für 15 Minuten gesperrt.</p>
        </div>
    `;

    const form = container.querySelector("#adminLoginForm");
    const pinInput = container.querySelector("#adminLoginPin");
    const status = container.querySelector("#adminLoginStatus");
    const slots = [...container.querySelectorAll("[data-pin-slot]")];
    const keypadButtons = [...container.querySelectorAll(".pin-key")];
    let pin = "";
    let isAuthenticating = false;

    function updateDisplay() {
        pinInput.value = pin;
        slots.forEach((slot, index) => {
            slot.classList.toggle("filled", index < pin.length);
            slot.textContent = index < pin.length ? "•" : "";
        });
    }

    function setKeypadDisabled(disabled) {
        keypadButtons.forEach((button) => {
            button.disabled = disabled;
        });
    }

    async function login() {
        if (isAuthenticating || !/^\d{4}$/.test(pin)) return;

        isAuthenticating = true;
        setKeypadDisabled(true);
        status.textContent = "Anmeldung wird geprüft …";

        try {
            const result = await callAuth({ action: "login_admin", pin });
            sessionStorage.setItem(SESSION_KEY, result.session_token);
            pin = "";
            onAuthenticated(result.member);
        } catch (error) {
            pin = "";
            updateDisplay();
            status.textContent = error.message;
        } finally {
            isAuthenticating = false;
            setKeypadDisabled(false);
        }
    }

    function addDigit(digit) {
        if (isAuthenticating || pin.length >= 4) return;
        pin += digit;
        status.textContent = "";
        updateDisplay();

        if (pin.length === 4) {
            login();
        }
    }

    container.querySelectorAll("[data-digit]").forEach((button) => {
        button.addEventListener("click", () => addDigit(button.dataset.digit));
    });

    container.querySelector("#pinClear").addEventListener("click", () => {
        if (isAuthenticating) return;
        pin = "";
        status.textContent = "";
        updateDisplay();
    });

    container.querySelector("#pinBackspace").addEventListener("click", () => {
        if (isAuthenticating) return;
        pin = pin.slice(0, -1);
        status.textContent = "";
        updateDisplay();
    });

    form.addEventListener("submit", (event) => event.preventDefault());
    updateDisplay();
}

export async function initializeAuth(container, onAuthenticated) {
    container.innerHTML = `
        <div class="form-header">
            <h2>SSD online</h2>
            <p>Sicherer Zugang zum Schulsanitätsdienst</p>
        </div>
        <p class="status-message">Anmeldestatus wird geprüft …</p>
    `;

    const existingToken = sessionStorage.getItem(SESSION_KEY);
    if (existingToken) {
        try {
            const result = await callAuth({
                action: "validate_session",
                session_token: existingToken
            });
            if (result.valid) {
                onAuthenticated(result.member);
                return;
            }
        } catch {
            sessionStorage.removeItem(SESSION_KEY);
        }
    }

    renderLoginForm(container, onAuthenticated);
}

export async function refreshAuthSession() {
    const token = sessionStorage.getItem(SESSION_KEY);
    if (!token) throw new Error("SESSION_INVALID");
    const result = await callAuth({
        action: "validate_session",
        session_token: token
    });
    return result.member;
}

export async function logoutAuth() {
    const token = sessionStorage.getItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);

    if (token) {
        try {
            await callAuth({ action: "logout", session_token: token });
        } catch {
            // Die lokale Sitzung bleibt auch dann gelöscht, wenn der Server nicht erreichbar ist.
        }
    }
}
