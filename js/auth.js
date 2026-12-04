import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase.js";

const AUTH_ENDPOINT = `${SUPABASE_URL}/functions/v1/ssd-auth`;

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
            INVALID_SETUP_KEY: "Der Ersteinrichtungsschlüssel ist nicht korrekt.",
            PIN_TOO_WEAK: "Diese PIN ist zu leicht zu erraten. Bitte wähle eine andere vierstellige PIN.",
            PIN_MUST_BE_FOUR_DIGITS: "Die PIN muss genau vier Ziffern enthalten.",
            SETUP_ALREADY_COMPLETED: "Die Administrator-Ersteinrichtung wurde bereits abgeschlossen.",
            ADMIN_SETUP_FAILED: "Der Administrator konnte nicht angelegt werden.",
            SERVER_CONFIGURATION_ERROR: "Die Serverkonfiguration ist noch nicht vollständig."
        };
        throw new Error(messages[result.error] || "Die Anfrage konnte nicht verarbeitet werden.");
    }

    return result;
}

function renderLockedMessage(container) {
    container.innerHTML = `
        <div class="form-header">
            <h2>SSD ist geschützt</h2>
            <p>Die Administrator-Ersteinrichtung wurde bereits abgeschlossen.</p>
        </div>
        <div class="security-note">
            Die Anmeldung mit persönlicher PIN wird als nächster Schritt eingerichtet.
            Bis dahin bleiben die Protokollfunktionen gesperrt.
        </div>
    `;
}

function renderSetupForm(container) {
    container.innerHTML = `
        <div class="form-header">
            <h2>Administrator einrichten</h2>
            <p>Lege das erste Administratorkonto für SSD online an.</p>
        </div>

        <div class="security-note">
            Der Einrichtungsschlüssel wird nur für diesen Vorgang verwendet.
            Die PIN wird nicht im Klartext gespeichert.
        </div>

        <form id="adminSetupForm" autocomplete="off">
            <label for="adminDisplayName">Anzeigename</label>
            <input id="adminDisplayName" name="display_name" type="text"
                value="Luca-Joel Schnieder" maxlength="100" required>

            <label for="adminSetupKey">Ersteinrichtungsschlüssel</label>
            <input id="adminSetupKey" name="setup_key" type="password"
                autocomplete="off" required>

            <label for="adminPin">Neue vierstellige Administrator-PIN</label>
            <input id="adminPin" name="pin" type="password"
                inputmode="numeric" pattern="[0-9]{4}" maxlength="4"
                autocomplete="new-password" required>

            <label for="adminPinConfirm">PIN wiederholen</label>
            <input id="adminPinConfirm" name="pin_confirm" type="password"
                inputmode="numeric" pattern="[0-9]{4}" maxlength="4"
                autocomplete="new-password" required>

            <p class="form-note">Keine einfachen Folgen oder vier gleichen Ziffern verwenden.</p>
            <p id="adminSetupStatus" class="status-message" role="status" aria-live="polite"></p>

            <button id="adminSetupSubmit" type="submit">Administrator anlegen</button>
        </form>
    `;

    const form = container.querySelector("#adminSetupForm");
    const status = container.querySelector("#adminSetupStatus");
    const submit = container.querySelector("#adminSetupSubmit");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const displayName = form.elements.display_name.value.trim();
        const setupKey = form.elements.setup_key.value;
        const pin = form.elements.pin.value;
        const pinConfirm = form.elements.pin_confirm.value;

        if (!/^\d{4}$/.test(pin)) {
            status.textContent = "Die PIN muss genau vier Ziffern enthalten.";
            return;
        }
        if (pin !== pinConfirm) {
            status.textContent = "Die beiden PIN-Eingaben stimmen nicht überein.";
            return;
        }
        if (!setupKey) {
            status.textContent = "Bitte gib den Ersteinrichtungsschlüssel ein.";
            return;
        }

        submit.disabled = true;
        status.textContent = "Administrator wird sicher angelegt …";

        try {
            const result = await callAuth({
                action: "setup_admin",
                display_name: displayName,
                setup_key: setupKey,
                pin
            });

            form.reset();
            container.innerHTML = `
                <div class="form-header">
                    <h2>Administrator angelegt</h2>
                    <p>${escapeHtml(result.member.display_name)} wurde als Administrator eingerichtet.</p>
                </div>
                <div class="security-note">
                    Entferne jetzt den Secret-Eintrag <strong>SSD_ADMIN_SETUP_KEY</strong>
                    in Supabase unter Edge Functions → Secrets.
                    Die PIN-Anmeldung wird anschließend als nächster Schritt eingerichtet.
                    Bis dahin bleiben die Protokolle gesperrt.
                </div>
            `;
        } catch (error) {
            status.textContent = error.message;
            submit.disabled = false;
        }
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

export async function initializeAuth(container) {
    container.innerHTML = `
        <div class="form-header">
            <h2>SSD online</h2>
            <p>Sicherer Zugang zum Schulsanitätsdienst</p>
        </div>
        <p class="status-message">Verbindungsstatus wird geprüft …</p>
    `;

    try {
        const result = await callAuth({ action: "check_setup" });
        if (result.setup_required) {
            renderSetupForm(container);
        } else {
            renderLockedMessage(container);
        }
    } catch {
        container.innerHTML = `
            <div class="form-header">
                <h2>Verbindung nicht möglich</h2>
                <p>Der Einrichtungsstatus konnte nicht geprüft werden.</p>
            </div>
            <div class="security-note">
                Bitte lade die Seite erneut. Die Protokollfunktionen bleiben aus Sicherheitsgründen gesperrt.
            </div>
        `;
    }
}
