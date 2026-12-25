
import { useRef, useState } from "react";
import * as XLSX from "xlsx";

import type { ManufacturerStock } from "../../types/manufacturerStock.types";

import {
    parseStockExcelFile,
    importStockRows,
} from "../../services/stockImportService";

import type { StockImportRow } from "../../types/stockImport.types";

import DraggableModal from "./DraggableModal";

interface StockExcelImportProps {
    stocks: ManufacturerStock[];
    onCompleted: () => Promise<void> | void;
}

const buttonClass =
    "rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-2 transition hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50";

const primaryButtonClass =
    "rounded-lg border border-brand bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50";

export default function StockExcelImport({
    stocks,
    onCompleted,
}: StockExcelImportProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [showModal, setShowModal] = useState(false);
    const [fileName, setFileName] = useState("");
    const [rows, setRows] = useState<StockImportRow[]>([]);
    const [note, setNote] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [loadingFile, setLoadingFile] = useState(false);
    const [saving, setSaving] = useState(false);

    const validRows = rows.filter(
        (row) => !row.error && row.product
    );

    const invalidRows = rows.filter(
        (row) => row.error || !row.product
    );

    const resetImport = () => {
        setFileName("");
        setRows([]);
        setNote("");
        setErrorMessage("");
        setSuccessMessage("");

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const closeModal = () => {
        if (saving || loadingFile) return;

        setShowModal(false);
        resetImport();
    };

    const openModal = () => {
        resetImport();
        setShowModal(true);
    };

    const downloadTemplate = () => {
        const worksheet = XLSX.utils.aoa_to_sheet([
            ["Product Code", "Quantity Received"],
            ["PRD-001", 500],
            ["PRD-002", 250],
        ]);

        worksheet["!cols"] = [
            { wch: 22 },
            { wch: 24 },
        ];

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Daily Stock"
        );

        XLSX.writeFile(
            workbook,
            "Nexus_Daily_Stock_Template.xlsx"
        );
    };

    const handleFileChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        setErrorMessage("");
        setSuccessMessage("");
        setRows([]);

        if (!file) return;

        setLoadingFile(true);
        setFileName(file.name);

        try {
            const parsedRows = await parseStockExcelFile(
                file,
                stocks
            );

            setRows(parsedRows);

            const invalidCount = parsedRows.filter(
                (row) => row.error || !row.product
            ).length;

            if (invalidCount > 0) {
                setErrorMessage(
                    `${invalidCount} invalid row(s) found. Please correct the file before importing.`
                );
            }
        } catch (error) {
            console.error("Excel file parsing failed:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to read the uploaded file."
            );
        } finally {
            setLoadingFile(false);

            // Allow the same file to be selected again.
            event.target.value = "";
        }
    };

    const handleImport = async () => {
        setErrorMessage("");
        setSuccessMessage("");

        if (rows.length === 0) {
            setErrorMessage("Please select an Excel file first.");
            return;
        }

        if (invalidRows.length > 0) {
            setErrorMessage(
                "Please correct all invalid rows before importing."
            );
            return;
        }

        setSaving(true);

        try {
            const result = await importStockRows(
                rows,
                undefined,
                fileName,
                note
            );

            await onCompleted();

            setSuccessMessage(
                `Successfully imported stock for ${result.savedCount} product(s). Total quantity added: ${result.totalQuantity.toLocaleString()}.`
            );

            setRows([]);
            setFileName("");
            setNote("");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (error) {
            console.error("Stock import failed:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to import stock. No rows were saved."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={openModal}
                aria-expanded={showModal}
                className={buttonClass}
            >
                Upload Daily Stock Excel
            </button>

            <DraggableModal
                isOpen={showModal}
                title="Upload Daily Stock Excel"
                description="Import received quantities from your daily stock sheet."
                onClose={closeModal}
                saving={saving || loadingFile}
                widthClass="max-w-5xl"
            >
                <div className="space-y-5 p-6">
                    {/* Excel template download */}
                    <div className="flex flex-col justify-between gap-3 rounded-lg border border-line bg-subtle p-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold text-ink">
                                Excel template
                            </p>

                            <p className="mt-1 text-xs text-ink-3">
                                Download the template to prepare your stock data.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={downloadTemplate}
                            className={buttonClass}
                        >
                            Download Template
                        </button>
                    </div>

                    {/* File selection */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-ink-2">
                            Select Excel or CSV file
                        </label>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            onChange={handleFileChange}
                            disabled={saving || loadingFile}
                            className="block w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink-2 file:mr-4 file:rounded-md file:border-0 file:bg-subtle file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink-2 hover:file:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
                        />

                        {fileName && (
                            <p className="mt-2 text-xs text-ink-3">
                                Selected file: {fileName}
                            </p>
                        )}

                        {loadingFile && (
                            <p className="mt-2 text-sm text-ink-3">
                                Reading worksheet...
                            </p>
                        )}
                    </div>

                    {/* Import preview */}
                    {rows.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-sm font-semibold text-ink">
                                    Import Preview
                                </h3>

                                <div className="flex gap-3 text-xs">
                                    <span className="text-ink-2">
                                        {rows.length} row(s)
                                    </span>

                                    <span className="font-medium text-ok">
                                        {validRows.length} valid
                                    </span>

                                    <span className="font-medium text-bad">
                                        {invalidRows.length} invalid
                                    </span>
                                </div>
                            </div>

                            <div className="max-h-72 overflow-auto rounded-lg border border-line">
                                <table className="w-full min-w-[600px] text-left text-sm">
                                    <thead className="sticky top-0 bg-subtle text-xs uppercase text-ink-3">
                                        <tr>
                                            <th className="px-4 py-3">
                                                Excel Row
                                            </th>

                                            <th className="px-4 py-3">
                                                Product Code
                                            </th>

                                            <th className="px-4 py-3">
                                                Product
                                            </th>

                                            <th className="px-4 py-3">
                                                Quantity
                                            </th>

                                            <th className="px-4 py-3">
                                                Validation
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-line">
                                        {rows.map((row) => (
                                            <tr
                                                key={row.rowNumber}
                                                className="transition hover:bg-subtle"
                                            >
                                                <td className="px-4 py-3 text-ink-3">
                                                    {row.rowNumber}
                                                </td>

                                                <td className="px-4 py-3 font-medium text-ink">
                                                    {row.productCode || "—"}
                                                </td>

                                                <td className="px-4 py-3 text-ink-2">
                                                    {row.product?.productName ?? "—"}
                                                </td>

                                                <td className="px-4 py-3 text-ink-2">
                                                    {Number.isFinite(row.quantity)
                                                        ? row.quantity.toLocaleString()
                                                        : "—"}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {row.error ? (
                                                        <span className="text-xs font-medium text-bad">
                                                            {row.error}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs font-medium text-ok">
                                                            Valid
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Import note */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-ink-2">
                            Import Note (optional)
                        </label>

                        <textarea
                            rows={2}
                            maxLength={500}
                            value={note}
                            onChange={(event) =>
                                setNote(event.target.value)
                            }
                            disabled={saving}
                            placeholder="Example: Daily factory stock delivery"
                            className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>

                    {/* Error message */}
                    {errorMessage && (
                        <div
                            role="alert"
                            className="rounded-lg border border-bad/30 bg-bad-bg px-4 py-3 text-sm text-bad"
                        >
                            {errorMessage}
                        </div>
                    )}

                    {/* Success message */}
                    {successMessage && (
                        <div
                            role="status"
                            className="rounded-lg border border-ok/30 bg-ok-bg px-4 py-3 text-sm text-ok"
                        >
                            {successMessage}
                        </div>
                    )}

                    {/* Footer actions */}
                    <div className="flex flex-col-reverse justify-end gap-3 border-t border-line pt-4 sm:flex-row">
                        <button
                            type="button"
                            onClick={resetImport}
                            disabled={saving || loadingFile}
                            className={buttonClass}
                        >
                            Clear
                        </button>

                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={saving || loadingFile}
                            className={buttonClass}
                        >
                            Close
                        </button>

                        <button
                            type="button"
                            onClick={handleImport}
                            disabled={
                                saving ||
                                loadingFile ||
                                rows.length === 0 ||
                                invalidRows.length > 0
                            }
                            className={primaryButtonClass}
                        >
                            {saving ? "Importing..." : "Import Stock"}
                        </button>
                    </div>
                </div>
            </DraggableModal>
        </>
    );
}
