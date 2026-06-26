import React from 'react';
import { utils, writeFile } from 'xlsx';
import jsPDF from 'jspdf'; // or import { jsPDF } from 'jspdf';
import { saveAs } from 'file-saver';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import autoTable from 'jspdf-autotable';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, HeadingLevel } from 'docx';

const ExportMenu = ({ getExportData, setIsOpen, fileName, sheetName, title }) => {

    const getProcessedData = () => {
        const { headers, data } = getExportData();
        const exportDate = `Tanggal Ekspor: ${format(new Date(), 'd MMMM yyyy', { locale: id })}`;

        const dataForExport = [
            [title],
            [exportDate],
            [], // Blank row
            headers,
            ...data
        ];
        return { headers, data: dataForExport, body: data };
    };

    const handleExportCSV = () => {
        const { data } = getProcessedData();
        const ws = utils.aoa_to_sheet(data);
        const csv = utils.sheet_to_csv(ws);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        saveAs(blob, `${fileName}.csv`);
        setIsOpen(false);
    };

    const handleExportXLSX = () => {
        const { data } = getProcessedData();
        const ws = utils.aoa_to_sheet(data);
        const wb = utils.book_new();
        utils.book_append_sheet(wb, ws, sheetName);
        writeFile(wb, `${fileName}.xlsx`);
        setIsOpen(false);
    };

    const handleExportPDF = () => {
        const { headers, body } = getProcessedData();
        const exportDate = `Tanggal Ekspor: ${format(new Date(), 'd MMMM yyyy', { locale: id })}`;
        const doc = new jsPDF();

        doc.text(title, 14, 15);
        doc.setFontSize(10);
        doc.text(exportDate, 14, 22);
        autoTable(doc, {
            head: [headers],
            body: body,
            startY: 28,
        });
        doc.save(`${fileName}.pdf`);
        setIsOpen(false);
    };

    const handleExportDOCX = () => {
        const { headers, body } = getProcessedData();

        const doc = new Document({
            sections: [{
                children: [
                    new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
                    new Paragraph({ text: `Tanggal Ekspor: ${format(new Date(), 'd MMMM yyyy', { locale: id })}` }),
                    new Paragraph({ text: "" }), // Blank line
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        rows: [
                            new TableRow({
                                children: headers.map(header => new TableCell({
                                    children: [new Paragraph({ text: header, bold: true })],
                                })),
                            }),
                            ...body.map(row => new TableRow({
                                children: row.map(cell => new TableCell({
                                    children: [new Paragraph(String(cell ?? ''))],
                                })),
                            })),
                        ],
                    }),
                ],
            }],
        });

        Packer.toBlob(doc).then(blob => {
            saveAs(blob, `${fileName}.docx`);
        });
        setIsOpen(false);
    };

    const handleExportTXT = () => {
        const { data } = getProcessedData();
        const text = data.map(row => row.join('\t')).join('\n');
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
        saveAs(blob, `${fileName}.txt`);
        setIsOpen(false);
    };

    return (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-md shadow-lg z-20 border dark:border-gray-600">
            <a onClick={handleExportCSV} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">.csv</a>
            <a onClick={handleExportXLSX} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">.xlsx (Excel)</a>
            <a onClick={handleExportDOCX} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">.docx (Word)</a>
            <a onClick={handleExportPDF} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">.pdf</a>
            <a onClick={handleExportTXT} className="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer">.txt</a>
        </div>
    );
};

export default ExportMenu;