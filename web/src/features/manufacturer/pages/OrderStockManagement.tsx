
import { useEffect, useRef } from "react";

import useStockAllocation from "../hooks/useStockAllocation";

import AllocationSummaryCards from "../components/order-stock-management/AllocationSummaryCards";
import AllocationPreviewCard from "../components/order-stock-management/AllocationPreviewCard";
import AgencyOrdersCard from "../components/order-stock-management/AgencyOrdersCard";

export default function OrderStockManagement() {
    const {
        reportId,
        orders,
        preview,
        loading,
        actionLoading,
        agencyGroups,
        allOrdersConfirmed,
        totalRequested,
        totalAvailable,
        previewItemsById,
        stockByProductId,
        getInventoryForItem,
        getStatusStyle,
        loadData,
        setPreview,
        handleConfirmOrder,
        handlePreviewAllocation,
        handleConfirmAllocation,
        handleReject,
        navigate,
    } = useStockAllocation();

    // Reference to the allocation preview section
    const previewSectionRef = useRef<HTMLDivElement>(null);

    // Automatically scroll to preview tables after preview is generated
    useEffect(() => {
        if (preview) {
            previewSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    }, [preview]);

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center p-6">
                <p className="text-sm text-slate-500">
                    Loading stock allocation data...
                </p>
            </div>
        );
    }

    // Navigate back to Agency Orders while preserving the selected SAP report
    const handleBackToAgencyOrders = () => {
        const destination = reportId
            ? `/manufacturer/agency-orders?reportId=${encodeURIComponent(reportId)}`
            : "/manufacturer/agency-orders";

        navigate(destination);
    };

    return (
        <div className="space-y-6 pb-10">

            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Order Stock Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-600">
                        Review combined agency demand and allocate available
                        manufacturing stock across the selected SAP report.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setPreview(null);
                        void loadData();
                    }}
                    disabled={actionLoading !== null}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Refresh Data
                </button>
            </div>

            {/* Selected SAP Report */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Selected SAP Report
                </p>

                <p className="mt-2 break-all text-sm font-semibold text-slate-900">
                    {reportId ?? "No report selected"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    Agency orders are loaded from the backend and filtered
                    by this SAP report.
                </p>
            </section>

            {/* Allocation Summary */}
            <AllocationSummaryCards
                orderCount={orders.length}
                agencyCount={agencyGroups.length}
                totalRequested={totalRequested}
                totalAvailable={totalAvailable}
            />

            {/* Preview Allocation Control */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Stock Allocation
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Preview how available manufacturer stock will
                            be distributed across confirmed agency orders.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => void handlePreviewAllocation()}
                        disabled={
                            !allOrdersConfirmed ||
                            actionLoading !== null
                        }
                        className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {actionLoading === "preview"
                            ? "Generating Preview..."
                            : "Preview Allocation"}
                    </button>
                </div>

                {!allOrdersConfirmed && (
                    <p className="mt-3 text-xs text-amber-700">
                        Confirm all agency orders before generating the
                        allocation preview.
                    </p>
                )}
            </section>

            {/* Allocation Preview Tables */}
            {preview && (
                <div
                    ref={previewSectionRef}
                    className="scroll-mt-6"
                >
                    <AllocationPreviewCard
                        preview={preview}
                        orders={orders}
                        stockByProductId={stockByProductId}
                        getStatusStyle={getStatusStyle}
                    />
                </div>
            )}

            {/* Agency Orders */}
            <AgencyOrdersCard
                agencyGroups={agencyGroups}
                reportId={reportId}
                previewItemsById={previewItemsById}
                actionLoading={actionLoading}
                getInventoryForItem={getInventoryForItem}
                getStatusStyle={getStatusStyle}
                onConfirmOrder={(orderId) =>
                    void handleConfirmOrder(orderId)
                }
                onReject={(itemId) =>
                    void handleReject(itemId)
                }
            />

            {/* Bottom Navigation and Confirmation */}
            <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center">

                {/* Bottom Left: Back to Agency Orders */}
                <button
                    type="button"
                    onClick={handleBackToAgencyOrders}
                    disabled={actionLoading !== null}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    ← Back to Agency Orders
                </button>

                {/* Bottom Right: Confirm Allocation */}
                <button
                    type="button"
                    onClick={() => void handleConfirmAllocation()}
                    disabled={
                        !preview ||
                        !allOrdersConfirmed ||
                        actionLoading !== null
                    }
                    className="rounded-lg bg-[#2858a8] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {actionLoading === "confirm-allocation"
                        ? "Confirming Allocation..."
                        : preview?.alreadyConfirmed
                            ? "Continue to Send to Warehouse"
                            : "Confirm Allocation"}
                </button>
            </div>
        </div>
    );
}
