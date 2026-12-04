function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

export function exportProtocolAsPDF(protocol) {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert("Bitte erlaube Pop-ups für den PDF-Export.");
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="de">
        <head>
            <meta charset="UTF-8">
            <title>SSD-Einsatzprotokoll</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    color: #222;
                }

                h1 {
                    color: #b3262d;
                }

                .field {
                    margin: 18px 0;
                    border-bottom: 1px solid #ddd;
                    padding-bottom: 10px;
                }

                strong {
                    display: block;
                    margin-bottom: 5px;
                }

                @media print {
                    body {
                        padding: 0;
                    }
                }
            </style>
        </head>
        <body>
            <h1>SSD – Einsatzprotokoll</h1>

            <div class="field">
                <strong>Datum</strong>
                ${escapeHTML(protocol.date)}
            </div>

            <div class="field">
                <strong>Uhrzeit</strong>
                ${escapeHTML(protocol.time)}
            </div>

            <div class="field">
                <strong>Einsatzort</strong>
                ${escapeHTML(protocol.location)}
            </div>

            <div class="field">
                <strong>Betroffene Person</strong>
                ${escapeHTML(protocol.person)}
            </div>

            <div class="field">
                <strong>Einsatzgrund</strong>
                ${escapeHTML(protocol.reason)}
            </div>

            <div class="field">
                <strong>Maßnahmen und Verlauf</strong>
                ${escapeHTML(protocol.description)}
            </div>

            <div class="field">
                <strong>SSD-Mitglieder</strong>
                ${escapeHTML(protocol.helpers)}
            </div>
        </body>
        </html>
    `);

    printWindow.document.close();

    printWindow.onload = () => {
        printWindow.print();
    };
}
