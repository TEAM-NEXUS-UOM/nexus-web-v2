
import { useRef, useState } from "react";
import type { DragEvent } from "react";

import DraggableModal from "../stocks/DraggableModal";

interface SapUploadSectionProps {
    isOpen: boolean;
    onClose: () => void;
    reportDate: string;
    onReportDateChange: (date: string) => void;
    selectedFile: File | null;
    onFileSelect: (file: File | null) => void;
    onUpload: () => void;
    uploading: boolean;
}

function SapUploadSection({
    isOpen,
    onClose,
    reportDate,
    onReportDateChange,
    selectedFile,
    onFileSelect,
    onUpload,
    uploading,
}: SapUploadSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (file?: File) => {
        if (file) {
            onFileSelect(file);
        }
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);

        handleFileChange(event.dataTransfer.files?.[0]);
    };

    const handleRemoveFile = () => {
        onFileSelect(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleClose = () => {
        if (uploading) return;

        setIsDragging(false);
        onClose();
    };

    return (
        <DraggableModal
            isOpen={isOpen}
            title="Upload SAP Report"
            description="Choose the SAP report Excel file and report date."
            onClose={handleClose}
            saving={uploading}
            widthClass="max-w-2xl"
        >
            <div className="space-y-5 p-6">
                {/* SAP report date */}
                <div>
                    <label
                        htmlFor="sap-report-date"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        SAP Report Date
                    </label>

                    <input
                        id="sap-report-date"
                        type="date"
                        value={reportDate}
                        onChange={(event) =>
                            onReportDateChange(event.target.value)
                        }
                        disabled={uploading}
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    />
                </div>

                {/* Drag-and-drop file area */}
                <div>
                    <p className="mb-2 block text-sm font-medium text-slate-700">
                        Upload Excel File
                    </p>

                    <div
                        onDragEnter={(event) => {
                            event.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragOver={(event) => {
                            event.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={(event) => {
                            event.preventDefault();

                            if (
                                !event.currentTarget.contains(
                                    event.relatedTarget as Node | null,
                                )
                            ) {
                                setIsDragging(false);
                            }
                        }}
                        onDrop={handleDrop}
                        className={`rounded-xl border-2 border-dashed p-8 text-center transition ${isDragging
                                ? "border-blue-500 bg-blue-50"
                                : "border-slate-300 bg-slate-50 hover:border-blue-400"
                            }`}
                    >
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-[#2858a8]">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 16V4" />
                                <path d="m7 9 5-5 5 5" />
                                <path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" />
                            </svg>
                        </div>

                        <p className="text-sm font-semibold text-slate-800">
                            Drag and drop your Excel file here
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Or browse your computer to select a file
                        </p>

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="mt-4 rounded-lg border border-[#2858a8] bg-white px-4 py-2 text-sm font-semibold text-[#2858a8] transition hover:bg-blue-50 disabled:opacity-50"
                        >
                            Browse Files
                        </button>

                        <p className="mt-3 text-xs text-slate-400">
                            Supported format: .xlsx
                        </p>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            className="hidden"
                            disabled={uploading}
                            onChange={(event) => {
                                handleFileChange(
                                    event.target.files?.[0],
                                );
                                event.target.value = "";
                            }}
                        />
                    </div>
                </div>

                {/* Selected file information */}
                {selectedFile && (
                    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-green-700">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <path d="M14 2v6h6" />
                                <path d="M8 13h8M8 17h8" />
                            </svg>
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-slate-500">
                                Selected file
                            </p>

                            <p className="break-all text-sm font-semibold text-slate-800">
                                {selectedFile.name}
                            </p>

                            <p className="text-xs text-slate-500">
                                {(selectedFile.size / 1024).toFixed(1)} KB
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleRemoveFile}
                            disabled={uploading}
                            className="text-sm font-semibold text-red-600 hover:text-red-700 disabled:opacity-50"
                        >
                            Remove
                        </button>
                    </div>
                )}

                {/* Actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={uploading}
                        className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onUpload}
                        disabled={!selectedFile || uploading}
                        className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {uploading ? "Uploading..." : "Upload SAP Report"}
                    </button>
                </div>
            </div>
        </DraggableModal>
    );
}

export default SapUploadSection;
