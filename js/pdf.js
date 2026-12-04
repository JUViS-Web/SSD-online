import { jsPDF } from "https://cdn.jsdelivr.net/npm/jspdf@3.0.1/+esm";

export function exportProtocolAsPDF(protocol) {
    const pdf = new jsPDF();

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;

    let y = 20;

    function addHeader() {
        pdf.setFillColor(179, 38, 45);
        pdf.rect(0, 0, pageWidth, 34, "F");

        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(22);
        pdf.text("SSD", margin, 16);

        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.text("SCHULSANITATSDIENST", margin, 24);

        pdf.setFontSize(9);
        pdf.text("EINSATZPROTOKOLL", pageWidth - margin, 20, {
            align: "right"
        });

        pdf.setTextColor(35, 35, 35);
        y = 47;
    }

    function checkSpace(height) {
        if (y + height > pageHeight - 25) {
            pdf.addPage();
            addHeader();
        }
    }

    function addSection(title) {
        checkSpace(17);

        pdf.setFillColor(245, 245, 247);
        pdf.roundedRect(
            margin,
            y - 5,
            contentWidth,
            11,
            2,
            2,
            "F"
        );

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.setTextColor(179, 38, 45);
        pdf.text(title, margin + 4, y + 2);

        y += 17;
    }

    function addField(title, value) {
        const text = String(value || "Keine Angabe");

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);

        const lines = pdf.splitTextToSize(text, contentWidth - 8);
        const height = 13 + lines.length * 5;

        checkSpace(height);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(90, 90, 90);
        pdf.text(title, margin + 2, y);

        y += 6;

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(35, 35, 35);
        pdf.text(lines, margin + 2, y);

        y += lines.length * 5 + 9;
    }

    addHeader();

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(17);
    pdf.setTextColor(35, 35, 35);
    pdf.text("Einsatzdokumentation", margin, y);

    y += 13;

    addSection("1. Einsatzdaten");

    addField("Datum", protocol.date);
    addField("Uhrzeit", protocol.time);
    addField("Einsatzort", protocol.location);

    addSection("2. Betroffene Person");

    addField("Angaben zur betroffenen Person", protocol.person);

    addSection("3. Einsatzgrund");

    addField("Grund des Einsatzes", protocol.reason);

    addSection("4. Maßnahmen und Verlauf");

    addField("Dokumentation", protocol.description);

    addSection("5. Eingesetzte SSD-Mitglieder");

    addField("Beteiligte Mitglieder", protocol.helpers);

    checkSpace(35);

    addSection("6. Bestätigung");

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(70, 70, 70);

    pdf.text("Unterschrift SSD-Mitglied:", margin, y);
    pdf.text("Unterschrift verantwortliche Person:", 110, y);

    y += 20;

    pdf.setDrawColor(120, 120, 120);
    pdf.line(margin, y, 85, y);
    pdf.line(110, y, pageWidth - margin, y);

    // Seitenzahlen
    const totalPages = pdf.internal.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);

        pdf.text(
            `SSD - Einsatzprotokoll | Seite ${i} von ${totalPages}`,
            pageWidth / 2,
            pageHeight - 10,
            { align: "center" }
        );
    }

    pdf.save("SSD-Einsatzprotokoll.pdf");
}
