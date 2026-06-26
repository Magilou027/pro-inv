import { utils, writeFile } from 'xlsx';
import { saveAs } from 'file-saver';
import { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType } from 'docx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Exports data to a CSV file.
 * @param {string[]} headers - The column headers.
 * @param {Object[]} data - The data rows.
 * @param {string} filename - The base filename (without extension).
 */
export const exportToCSV = (headers, data, filename) => {
    const csvRows = [
        headers.join(','),
        ...data.map(row => headers.map(header => JSON.stringify(row[header] ?? '')).join(','))
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${filename}.csv`);
};

/**
 * Exports data to a plain text file with aligned columns.
 * @param {string[]} headers - The column headers.
 * @param {Object[]} data - The data rows.
 * @param {string} filename - The base filename (without extension).
 */
export const exportToTXT = (headers, data, filename) => {
    const colWidths = headers.map(h => h.length);
    data.forEach(row => {
        headers.forEach((h, i) => {
            const val = String(row[h] || '');
            if (val.length > colWidths[i]) colWidths[i] = val.length;
        });
    });

    const pad = (str, len) => String(str).padEnd(len, ' ');
    let textContent = headers.map((h, i) => pad(h, colWidths[i])).join(' | ') + '\n';
    textContent += headers.map((h, i) => ''.padEnd(colWidths[i], '-')).join('-|-') + '\n';
    data.forEach(row => {
        textContent += headers.map((h, i) => pad(row[h], colWidths[i])).join(' | ') + '\n';
    });

    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    saveAs(blob, `${filename}.txt`);
};

/**
 * Exports data to an XLSX (Excel) file.
 * @param {Object[]} data - The data rows.
 * @param {string} filename - The base filename (without extension).
 * @param {string} sheetName - The name of the worksheet.
 */
export const exportToXLSX = (data, filename, sheetName = 'Data') => {
    const worksheet = utils.json_to_sheet(data);
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, sheetName);
    writeFile(workbook, `${filename}.xlsx`);
};

/**
 * Exports data to a DOCX (Word) file.
 * @param {string[]} headers - The column headers.
 * @param {Object[]} data - The data rows.
 * @param {string} filename - The base filename (without extension).
 * @param {string} title - The document title.
 */
export const exportToDOCX = async (headers, data, filename, title) => {
    const tableHeader = new TableRow({ children: headers.map(header => new TableCell({ width: { size: 2500, type: WidthType.DXA }, children: [new Paragraph({ text: header, bold: true })] })) });
    const tableRows = data.map(item => new TableRow({ children: headers.map(header => new TableCell({ children: [new Paragraph(String(item[header] ?? ''))] })) }));
    const doc = new Document({ sections: [{ children: [new Paragraph({ text: title, heading: "Heading1" }), new Table({ rows: [tableHeader, ...tableRows] })] }] });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${filename}.docx`);
};

/**
 * Exports data to a PDF file.
 * @param {string[]} headers - The column headers.
 * @param {Object[]} data - The data rows.
 * @param {string} filename - The base filename (without extension).
 * @param {string} title - The document title.
 */
export const exportToPDF = (headers, data, filename, title) => {
    const doc = new jsPDF();
    doc.text(title, 14, 15);
    autoTable(doc, { head: [headers], body: data.map(row => headers.map(header => row[header])) });
    doc.save(`${filename}.pdf`);
};