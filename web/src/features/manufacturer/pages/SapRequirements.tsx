import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import SapUploadSection from "../components/sap-requirements/SapUploadSection";
import SapReportsTable from "../components/sap-requirements/SapReportsTable";
import GenerateAgencyOrdersPopup from "../components/sap-requirements/GenerateAgencyOrdersPopup";

import useSapRequirements from "../hooks/useSapRequirements";

function SapRequirements() {
    const navigate = useNavigate();

    const {
        reports,
        selectedReport,
        setSelectedReportId,
        generatedReportIds,
        reportDate,
        setReportDate,
        selectedFile,
        loading,
        uploading,
        generating,
        uploadModalOpen,
        setUploadModalOpen,
        handleFileSelect,
        handleUpload,
        handleGenerateOrders,
        getStatusStyle,
    } = useSapRequirements();

    const [generatePopupOpen, setGeneratePopupOpen] = useState(false);

    const selectedPanelRef = useRef<HTMLElement>(null);

    // Bring the selected report panel into view.
    useEffect(() => {
        selectedPanelRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
        });
    }, [selectedReport?.reportId]);

    const selectedHasOrders =
        selectedReport !== undefined &&
        generatedReportIds.has(selectedReport.reportId);

    // Navigate to the related Agency Orders page
    const goToAgencyOrders = (reportId: string) => {
        navigate(
            `/manufacturer/agency-orders?reportId=${encodeURIComponent(reportId)}`
        );
    };

    // Reports with orders open them. Others can generate orders here.
    const handleViewDetails = (reportId: string) => {
        if (generatedReportIds.has(reportId)) {
            goToAgencyOrders(reportId);
        } else {
            setSelectedReportId(reportId);
        }
    };

    // Generate agency orders
    const handleGenerate = async () => {
        const reportId = await handleGenerateOrders();

        if (reportId) {
            setGeneratePopupOpen(false);
            goToAgencyOrders(reportId);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center p-6">
                <p className="text-sm text-slate-500">
                    Loading SAP requirements...
                </p>
            </div>
        );
    }

    return (
        <div className="relative space-y-6">

            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        SAP Requirements
                    </h1>

                    <p className="mt-2 text-sm text-slate-600">
                        Import SAP reports and generate agency-wise orders.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setUploadModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                    <span className="text-lg">+</span>
                    Select Excel File
                </button>
            </div>

            {/* SAP Upload Popup */}
            <SapUploadSection
                isOpen={uploadModalOpen}
                onClose={() => setUploadModalOpen(false)}
                reportDate={reportDate}
                onReportDateChange={setReportDate}
                selectedFile={selectedFile}
                onFileSelect={handleFileSelect}
                onUpload={handleUpload}
                uploading={uploading}
            />

            {/* Selected SAP Report */}
            {selectedReport && (
                <section
                    ref={selectedPanelRef}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                            <h3 className="font-semibold text-slate-900">
                                Selected SAP Report
                            </h3>

                            <p className="mt-1 break-all text-sm text-slate-600">
                                {selectedReport.fileName}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {selectedReport.items.length} report items
                                {" · "}
                                {selectedReport.status}
                            </p>
                        </div>

                        {selectedHasOrders ? (
                            <button
                                type="button"
                                onClick={() => goToAgencyOrders(selectedReport.reportId)}
                                className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                            >
                                View Agency Orders
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setGeneratePopupOpen(true)}
                                disabled={
                                    generating ||
                                    uploading ||
                                    selectedReport.items.length === 0
                                }
                                className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Generate Agency Orders
                            </button>
                        )}
                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        {selectedHasOrders
                            ? "Agency orders already exist for this report."
                            : "Generated agency orders are initially saved as DRAFT. After generation, you will be taken to the Agency Orders page."}
                    </p>
                </section>
            )}

            {/* Existing SAP Reports - View Details Only */}
            <section className="space-y-5">
                <SapReportsTable
                    reports={reports}
                    getStatusStyle={getStatusStyle}
                    onViewDetails={(report) =>
                        handleViewDetails(report.reportId)
                    }
                />
            </section>

            {/* Draggable Generate Agency Orders Popup */}
            <GenerateAgencyOrdersPopup
                isOpen={generatePopupOpen}
                selectedReport={selectedReport}
                generating={generating}
                uploading={uploading}
                onClose={() => setGeneratePopupOpen(false)}
                onConfirm={() => void handleGenerate()}
            />
        </div>
    );
}

export default SapRequirements;