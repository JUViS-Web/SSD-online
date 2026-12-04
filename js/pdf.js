import { jsPDF } from "https://cdn.jsdelivr.net/npm/jspdf@3.0.1/+esm";

export function exportProtocolAsPDF(protocol) {
    const pdf = new jsPDF();

    let y = 25;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.setTextColor(179, 38, 45);
    pdf.text("SSD – Einsatzprotokoll", 20, y);

    y += 15;

    pdf.setTextColor(30, 30, 30);

    function addField(title, value) {
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.text(title, 20, y);

        y += 7;

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);

        const lines = pdf.splitTextToSize(
            String(value || "Keine Angabe"),
            170
        );

        if (y + lines.length * 6 > 275) {
            pdf.addPage();
            y = 20;
        }

        pdf.text(lines, 20, y);
        y += lines.length * 6 + 9;
    }

    addField("Datum", protocol.date);
    addField("Uhrzeit", protocol.time);
    addField("Einsatzort", protocol.location);
    addField("Betroffene Person", protocol.person);
    addField("Einsatzgrund", protocol.reason);
    addField("Maßnahmen und Verlauf", protocol.description);
    addField("Eingesetzte SSD-Mitglieder", protocol.helpers);

    pdf.save("SSD-Einsatzprotokoll.pdf");
}
