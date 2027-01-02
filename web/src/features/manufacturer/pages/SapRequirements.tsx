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
                <p className="text-sm text-ink-3">
                    Loading SAP requirements...
                </p>
            </div>
        );
    }

    return (
        <div className="relative space-y-6">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-ink">SAP Requirements</h1>
                    <p className="mt-2 text-sm text-ink-3">
                        Import SAP reports and generate agency-wise orders.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setUploadModalOpen(true)}
                    className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong"
                >
                    Upload SAP report
                </button>
            </div>

            <ol className="grid gap-3 sm:grid-cols-3">
                {[
                    ["1. Upload", "Choose the .xlsx file and report date."],
                    ["2. Review and generate", "Check the lines, then create draft orders."],
                    ["3. Process orders", "Continue on the Agency Orders page."],
                ].map(([title, help]) => (
                    <li key={title} className="rounded-xl border border-line bg-surface p-4">
                        <p className="text-sm font-semibold text-ink">{title}</p>
                        <p className="mt-1 text-sm text-ink-3">{help}</p>
                    </li>
                ))}
            </ol>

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
                    className="rounded-xl border border-line bg-surface p-5"
                >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                            <h3 className="font-semibold text-ink">
                                Selected SAP Report
                            </h3>

                            <p className="mt-1 break-all text-sm text-ink-2">
                                {selectedReport.fileName}
                            </p>

                            <p className="mt-1 text-xs text-ink-3">
                                {selectedReport.items.length} report items
                                {" · "}
                                {selectedReport.status}
                            </p>
                        </div>

                        {selectedHasOrders ? (
                            <button
                                type="button"
                                onClick={() => goToAgencyOrders(selectedReport.reportId)}
                                className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong"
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
                                className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Generate Agency Orders
                            </button>
                        )}
                    </div>

                    <p className="mt-3 text-xs text-ink-3">
                        {selectedHasOrders
                            ? "Agency orders already exist for this report."
                            : "Generated agency orders are initially saved as DRAFT. After generation, you will be taken to the Agency Orders page."}
                    </p>

                    <div className="mt-4 max-h-80 overflow-auto">
                        <table className="w-full min-w-[520px] text-left text-sm [&_td]:py-2 [&_td]:pr-4 [&_th]:pb-2 [&_th]:pr-4 [&_th]:font-medium">
                            <thead className="border-b border-line text-ink-3">
                                <tr>
                                    <th>Agency</th>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Due payment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line text-ink-2">
                                {selectedReport.items.map((item) => (
                                    <tr key={item.reportItemId}>
                                        <td>{item.agencyName}</td>
                                        <td>{item.productName}</td>
                                        <td>{item.quantity.toLocaleString()}</td>
                                        <td>{item.duePayment?.toLocaleString() ?? "—"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {/* Existing SAP Reports - View Details Only */}
            <section className="space-y-5">
                <SapReportsTable
                    reports={reports}
                    generatedReportIds={generatedReportIds}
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