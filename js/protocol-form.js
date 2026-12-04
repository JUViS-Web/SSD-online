import { exportProtocolAsPDF } from "./pdf.js";

export function createProtocolForm(container) {
    container.innerHTML = `
        <div class="form-header">
            <h2>Neues Einsatzprotokoll</h2>
            <p>Dokumentation eines SSD-Einsatzes</p>
        </div>

        <form id="protocolForm">

            <label for="date">Datum *</label>
            <input type="date" id="date" name="date" required>

            <label for="time">Uhrzeit *</label>
            <input type="time" id="time" name="time" required>

            <label for="location">Einsatzort *</label>
            <input type="text" id="location" name="location" required>

            <label for="person">Betroffene Person</label>
            <input type="text" id="person" name="person">

            <label for="reason">Einsatzgrund *</label>
            <select id="reason" name="reason" required>
                <option value="">Bitte auswählen</option>
                <option value="Verletzung">Verletzung</option>
                <option value="Unwohlsein">Unwohlsein</option>
                <option value="Erkrankung">Erkrankung</option>
                <option value="Sonstiges">Sonstiges</option>
            </select>

            <label for="description">Maßnahmen und Verlauf *</label>
            <textarea id="description" name="description" rows="5" required></textarea>

            <label for="helpers">Eingesetzte SSD-Mitglieder *</label>
            <input type="text" id="helpers" name="helpers" required>

            <button type="submit">PDF erstellen</button>

            <p class="form-note">* Pflichtfelder</p>
        </form>
    `;

    const form = container.querySelector("#protocolForm");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const formData = new FormData(form);
        const protocol = Object.fromEntries(formData.entries());

        try {
            exportProtocolAsPDF(protocol);
        } catch (error) {
            console.error("PDF-Fehler:", error);
            alert("Das PDF konnte nicht erstellt werden.");
        }
    });
}
