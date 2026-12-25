
import { useEffect, useState } from "react";

import {
    generateAgencyOrders,
    getSapReports,
    importSapReport,
} from "../services/sapReportService";

import type {
    SapReport,
    SapReportStatus,
} from "../types/sapReport.types";

import SapUploadSection from "../components/sap-requirements/SapUploadSection";
import SapReportsTable from "../components/sap-requirements/SapReportsTable";

function SapRequirements() {
    const [reports, setReports] = useState<SapReport[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [reportDate, setReportDate] = useState(
        new Date().toISOString().slice(0, 10),
    );
    const [selectedReportId, setSelectedReportId] = useState("");

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [generating, setGenerating] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Load SAP reports from backend.
    const loadReports = async () => {
        const reportList = await getSapReports();
        setReports(reportList);
    };

    useEffect(() => {
        let active = true;

        async function loadData() {
            try {
                setLoading(true);
                setErrorMessage("");

                const reportList = await getSapReports();

                if (active) {
                    setReports(reportList);
                }
            } catch (error) {
                console.error("Failed to load SAP requirements:", error);

                if (active) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Failed to load SAP requirements.",
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        void loadData();

        return () => {
            active = false;
        };
    }, []);

    const getStatusStyle = (_status: SapReportStatus): string => {
        return "bg-transparent text-inherit border-0 shadow-none font-normal";
    };

    // Validate selected Excel file.
    const handleFileSelect = (file: File) => {
        setSuccessMessage("");
        setErrorMessage("");

        if (!file.name.toLowerCase().endsWith(".xlsx")) {
            setSelectedFile(null);
            setErrorMessage("Please select a valid Excel file (.xlsx).");
            return;
        }

        setSelectedFile(file);
    };

    // Upload Excel file to backend.
    const handleUpload = async () => {
        if (!selectedFile) {
            setErrorMessage("Please select an Excel file first.");
            return;
        }

        if (!reportDate) {
            setErrorMessage("Please select the SAP report date.");
            return;
        }

        try {
            setUploading(true);
            setErrorMessage("");
            setSuccessMessage("");

            const response = await importSapReport(selectedFile, reportDate);

            await loadReports();

            setSelectedReportId(response.reportId);
            setSelectedFile(null);

            setSuccessMessage(
                `SAP report imported successfully. ${response.importedItems} items from ${response.agencyCount} agencies.`,
            );
        } catch (error) {
            console.error("SAP report import failed:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to import SAP report.",
            );
        } finally {
            setUploading(false);
        }
    };

    // Generate one DRAFT AgencyOrder per agency.
    const handleGenerateOrders = async () => {
        if (!selectedReportId) {
            setErrorMessage("Please select a SAP report first.");
            return;
        }

        const selectedReport = reports.find(
            (report) => report.reportId === selectedReportId,
        );

        if (!selectedReport) {
            setErrorMessage("Selected SAP report could not be found.");
            return;
        }

        if (selectedReport.items.length === 0) {
            setErrorMessage("This SAP report has no imported items.");
            return;
        }

        try {
            setGenerating(true);
            setErrorMessage("");
            setSuccessMessage("");

            const response = await generateAgencyOrders(selectedReportId);

            await loadReports();

            setSuccessMessage(
                `Agency orders generated successfully. ${response.generatedOrders} orders and ${response.generatedItems} items created.`,
            );
        } catch (error) {
            console.error("Agency order generation failed:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to generate agency orders.",
            );
        } finally {
            setGenerating(false);
        }
    };

    const selectedReport = reports.find(
        (report) => report.reportId === selectedReportId,
    );

    if (loading) {
        return (
            <div className="p-6 text-sm text-slate-600">
                Loading SAP requirements...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    SAP Requirements
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Import SAP reports and generate agency-wise orders.
                </p>
            </div>

            {errorMessage && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {errorMessage}
                </div>
            )}

            {successMessage && (
                <div
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                    {successMessage}
                </div>
            )}

            <SapUploadSection onFileSelect={handleFileSelect} />

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label
                            htmlFor="sap-report-date"
                            className="mb-1.5 block text-sm font-medium text-slate-700"
                        >
                            SAP Report Date
                        </label>

                        <input
                            id="sap-report-date"
                            type="date"
                            value={reportDate}
                            onChange={(event) => setReportDate(event.target.value)}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={handleUpload}
                            disabled={!selectedFile || uploading}
                            className="w-full rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading ? "Uploading..." : "Upload SAP Report"}
                        </button>
                    </div>
                </div>

                {selectedFile && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                        <div className="min-w-0">
                            <p className="text-xs text-slate-500">
                                Selected file
                            </p>
                            <p className="break-all text-sm font-medium text-slate-800">
                                {selectedFile.name}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedFile(null)}
                            disabled={uploading}
                            className="ml-auto text-sm font-medium text-slate-600 hover:text-slate-900"
                        >
                            Remove
                        </button>
                    </div>
                )}
            </section>

            <section className="space-y-5">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        SAP Reports
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Select a report to review it and generate agency orders.
                    </p>
                </div>

                <SapReportsTable
                    reports={reports}
                    getStatusStyle={getStatusStyle}
                    onSelectReport={(report) => {
                        setSelectedReportId(report.reportId);
                        setErrorMessage("");
                        setSuccessMessage("");
                    }}
                />

                {selectedReport && (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                                <h3 className="font-semibold text-slate-900">
                                    Selected SAP Report
                                </h3>
                                <p className="mt-1 break-all text-sm text-slate-600">
                                    {selectedReport.fileName}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    {selectedReport.items.length} report items ·{" "}
                                    {selectedReport.status}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleGenerateOrders}
                                disabled={
                                    generating ||
                                    selectedReport.items.length === 0
                                }
                                className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {generating
                                    ? "Generating..."
                                    : "Generate Agency Orders"}
                            </button>
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                            Generated agency orders are initially saved as DRAFT.
                        </p>
                    </div>
                )}
            </section>
        </div>
    );
}

export default SapRequirements;
