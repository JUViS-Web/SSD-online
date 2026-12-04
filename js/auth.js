import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase.js";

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
        <div class="form-header">
            <h2>Anmeldung</h2>
            <p>Gib deine vierstellige Administrator-PIN ein.</p>
        </div>

        <form id="adminLoginForm" autocomplete="off">
            <label for="adminLoginPin">Administrator-PIN</label>
            <input
                id="adminLoginPin"
                name="pin"
                type="password"
                inputmode="numeric"
                pattern="[0-9]{4}"
                maxlength="4"
                minlength="4"
                autocomplete="off"
                enterkeyhint="done"
                aria-label="Vierstellige Administrator-PIN"
                required
            >
            <p id="adminLoginStatus" class="status-message" role="status" aria-live="polite"></p>
            <button id="adminLoginSubmit" type="submit">Anmelden</button>
        </form>
        <p class="form-note">Der Zugang ist geschützt. Nach fünf falschen Eingaben wird die Anmeldung für 15 Minuten gesperrt.</p>
    `;

    const form = container.querySelector("#adminLoginForm");
    const pinInput = container.querySelector("#adminLoginPin");
    const status = container.querySelector("#adminLoginStatus");
    const submit = container.querySelector("#adminLoginSubmit");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const pin = pinInput.value;

        if (!/^\d{4}$/.test(pin)) {
            status.textContent = "Die PIN muss genau vier Ziffern enthalten.";
            pinInput.focus();
            return;
        }

        submit.disabled = true;
        status.textContent = "Anmeldung wird geprüft …";

        try {
            const result = await callAuth({ action: "login_admin", pin });
            sessionStorage.setItem(SESSION_KEY, result.session_token);
            pinInput.value = "";
            onAuthenticated(result.member);
        } catch (error) {
            status.textContent = error.message;
            pinInput.value = "";
            pinInput.focus();
            submit.disabled = false;
        }
    });

    pinInput.focus();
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
