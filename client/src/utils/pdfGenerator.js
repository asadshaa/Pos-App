import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generatePDF = (title, columns, data, fileName = 'report.pdf') => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    // Table
    autoTable(doc, {
        head: [columns],
        body: data,
        startY: 40,
        theme: 'grid',
        headStyles: { fillColor: [124, 58, 237] }, // Purple matching theme
        styles: { fontSize: 10, cellPadding: 3 },
    });

    doc.save(fileName);
};
