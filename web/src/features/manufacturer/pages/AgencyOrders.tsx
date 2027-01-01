
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { getSapReports } from "../services/sapReportService";

import type { SapReport } from "../types/sapReport.types";

import AgencyOrdersSection from "../components/agency-orders/AgencyOrdersSection";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

import {
    confirmManagementAgencyOrder,
    getManagementAgencyOrders,
    getManagementManufacturerStock,
    rejectManagementOrderItem,
    updateAgencyOrderItemQuantity,
} from "../services/agencyOrderManagementService";

import type {
    BackendAgencyOrder,
    ManufacturerStock,
} from "../services/agencyOrderManagementService";

const DEFAULT_LOW_STOCK_THRESHOLD = 100;
const THRESHOLD_STORAGE_KEY = "nexus.manufacturer.lowStockThreshold";

function AgencyOrders() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const { notify } = useManufacturerNotification();

    const requestedReportId = searchParams.get("reportId") ?? "";

    const [reports, setReports] = useState<SapReport[]>([]);
    const [orders, setOrders] = useState<BackendAgencyOrder[]>([]);
    const [stock, setStock] = useState<ManufacturerStock[]>([]);

    const [selectedReportId, setSelectedReportId] =
        useState(requestedReportId);

    const [threshold, setThreshold] = useState(() => {
        const stored = localStorage.getItem(THRESHOLD_STORAGE_KEY);

        if (stored === null) {
            return DEFAULT_LOW_STOCK_THRESHOLD;
        }

        const parsed = Number(stored);

        return Number.isFinite(parsed) && parsed >= 0
            ? parsed
            : DEFAULT_LOW_STOCK_THRESHOLD;
    });

    const [loading, setLoading] = useState(true);
    const [savingItemId, setSavingItemId] = useState<string | null>(null);
    const [processingItemId, setProcessingItemId] = useState<string | null>(null);

    // Load SAP reports, agency orders and manufacturer stock.
    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [
                reportData,
                orderData,
                stockData,
            ] = await Promise.all([
                getSapReports(),
                getManagementAgencyOrders(),
                getManagementManufacturerStock(),
            ]);

            setReports(reportData);
            setOrders(orderData);
            setStock(stockData);

            const reportFromUrl =
                requestedReportId || selectedReportId;

            const reportExists = reportData.some(
                report => report.reportId === reportFromUrl,
            );

            const nextReportId = reportExists
                ? reportFromUrl
                : reportData[0]?.reportId ?? "";

            setSelectedReportId(nextReportId);

            if (nextReportId && nextReportId !== requestedReportId) {
                setSearchParams(
                    { reportId: nextReportId },
                    { replace: true },
                );
            }
        } catch (error) {
            console.error("Failed to load Agency Orders:", error);

            notify({
                type: "error",
                title: "Loading Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to load agency orders from the backend.",
            });
        } finally {
            setLoading(false);
        }
    }, [
        requestedReportId,
        selectedReportId,
        setSearchParams,
        notify,
    ]);

    // Fetch initial data without synchronously updating state inside the effect.
    useEffect(() => {
        let active = true;

        const fetchData = async () => {
            try {
                const [
                    reportData,
                    orderData,
                    stockData,
                ] = await Promise.all([
                    getSapReports(),
                    getManagementAgencyOrders(),
                    getManagementManufacturerStock(),
                ]);

                if (!active) {
                    return;
                }

                setReports(reportData);
                setOrders(orderData);
                setStock(stockData);

                const reportFromUrl =
                    requestedReportId || selectedReportId;

                const reportExists = reportData.some(
                    report => report.reportId === reportFromUrl,
                );

                const nextReportId = reportExists
                    ? reportFromUrl
                    : reportData[0]?.reportId ?? "";

                setSelectedReportId(nextReportId);

                if (nextReportId && nextReportId !== requestedReportId) {
                    setSearchParams(
                        { reportId: nextReportId },
                        { replace: true },
                    );
                }
            } catch (error) {
                console.error("Failed to load Agency Orders:", error);

                if (active) {
                    notify({
                        type: "error",
                        title: "Loading Failed",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Failed to load agency orders from the backend.",
                    });
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void fetchData();

        return () => {
            active = false;
        };
    }, [requestedReportId, selectedReportId, setSearchParams, notify]);

    const selectedReport = reports.find(
        report => report.reportId === selectedReportId,
    );

    const selectedOrders = useMemo(
        () =>
            orders.filter(
                order => order.reportId === selectedReportId,
            ),
        [orders, selectedReportId],
    );

    const stockByProductId = useMemo(() => {
        const map = new Map<string, ManufacturerStock>();

        stock.forEach(item => {
            map.set(item.productId, item);
        });

        return map;
    }, [stock]);

    /*
     * Calculate combined requested quantities across all agency
     * orders belonging to the selected SAP report.
     *
     * Projected remaining stock:
     * available manufacturer stock - combined report demand.
     */
    const projectedStockByProductId = useMemo(() => {
        const demandByProduct = new Map<string, number>();

        selectedOrders.forEach(order => {
            order.items.forEach(item => {
                const currentDemand =
                    demandByProduct.get(item.productId) ?? 0;

                demandByProduct.set(
                    item.productId,
                    currentDemand + item.requestedQty,
                );
            });
        });

        const projected = new Map<string, number>();

        demandByProduct.forEach((totalDemand, productId) => {
            const available =
                stockByProductId.get(productId)?.quantityAvailable ?? 0;

            projected.set(
                productId,
                available - totalDemand,
            );
        });

        return projected;
    }, [selectedOrders, stockByProductId]);

    // Update the configurable low-stock warning threshold.
    const handleThresholdChange = (value: number) => {
        if (!Number.isFinite(value) || value < 0) {
            return;
        }

        setThreshold(value);

        localStorage.setItem(
            THRESHOLD_STORAGE_KEY,
            String(value),
        );
    };

    // Select an SAP report.
    const handleSelectReport = (reportId: string) => {
        setSelectedReportId(reportId);

        setSearchParams(
            reportId ? { reportId } : {},
        );
    };

    // Update an agency order item's requested quantity.
    const handleSaveQuantity = async (
        itemId: string,
        quantity: number,
    ) => {
        try {
            setSavingItemId(itemId);

            await updateAgencyOrderItemQuantity(
                itemId,
                quantity,
            );

            await loadData();

            notify({
                type: "success",
                title: "Quantity Updated",
                message: "Requested quantity updated successfully.",
            });
        } catch (error) {
            console.error("Failed to update requested quantity:", error);

            notify({
                type: "error",
                title: "Update Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to update requested quantity.",
            });
        } finally {
            setSavingItemId(null);
        }
    };

    // Confirm only the selected individual agency order.
    const handleConfirmOrder = async (orderId: string) => {
        try {
            setProcessingItemId(orderId);

            await confirmManagementAgencyOrder(orderId);

            await loadData();

            notify({
                type: "success",
                title: "Order Confirmed",
                message:
                    "Agency order confirmed successfully. You can continue reviewing the other orders.",
            });
        } catch (error) {
            console.error("Failed to confirm agency order:", error);

            notify({
                type: "error",
                title: "Confirmation Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to confirm agency order.",
            });
        } finally {
            setProcessingItemId(null);
        }
    };

    // Reject an individual product request.
    const handleReject = async (itemId: string) => {
        try {
            setProcessingItemId(itemId);

            const result = await rejectManagementOrderItem(itemId);

            await loadData();

            notify({
                type: "success",
                title: "Request Rejected",
                message: result.message || "Product request rejected.",
            });
        } catch (error) {
            console.error("Failed to reject product request:", error);

            notify({
                type: "error",
                title: "Rejection Failed",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to reject product request.",
            });
        } finally {
            setProcessingItemId(null);
        }
    };

    // Continue to Order Stock Management with the selected SAP report.
    const handleContinueToStockManagement = () => {
        if (!selectedReportId) {
            notify({
                type: "warning",
                title: "SAP Report Required",
                message: "Please select an SAP report.",
            });

            return;
        }

        const confirmedOrders = selectedOrders.filter(
            order => order.status === "CONFIRMED",
        );

        if (confirmedOrders.length === 0) {
            notify({
                type: "warning",
                title: "No Approved Orders",
                message:
                    "Confirm at least one agency order before continuing.",
            });

            return;
        }

        navigate(
            `/manufacturer/order-stock-management?reportId=${encodeURIComponent(selectedReportId)}`,
        );
    };

    if (loading) {
        return (
            <div className="p-6 text-sm text-slate-600">
                Loading agency orders from the backend...
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            <header>
                <h1 className="text-2xl font-bold text-slate-900">
                    Agency Orders
                </h1>

                <p className="mt-2 text-sm text-slate-600">
                    Review agency requests generated from SAP reports
                    and check projected manufacturer stock.
                </p>
            </header>

            <section className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-2">
                <div>
                    <label
                        htmlFor="sap-report"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        Select SAP Report
                    </label>

                    <select
                        id="sap-report"
                        value={selectedReportId}
                        onChange={event =>
                            handleSelectReport(event.target.value)
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600"
                    >
                        <option value="">
                            Select a report
                        </option>

                        {reports.map(report => (
                            <option
                                key={report.reportId}
                                value={report.reportId}
                            >
                                {report.fileName}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="low-stock-threshold"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        Low-stock warning threshold
                    </label>

                    <input
                        id="low-stock-threshold"
                        type="number"
                        min={0}
                        value={threshold}
                        onChange={event =>
                            handleThresholdChange(Number(event.target.value))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
                    />

                    <p className="mt-1 text-xs text-slate-500">
                        Default: 100 units. A warning appears when projected
                        remaining stock is below this value.
                    </p>
                </div>
            </section>

            {!selectedReport ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    No SAP report selected. Upload a SAP report and generate agency orders first.
                </div>
            ) : (
                <AgencyOrdersSection
                    reportId={selectedReport.reportId}
                    reportFileName={selectedReport.fileName}
                    reportDate={String(selectedReport.reportDate)}
                    orders={selectedOrders}
                    stockByProductId={stockByProductId}
                    projectedStockByProductId={projectedStockByProductId}
                    threshold={threshold}
                    savingItemId={savingItemId}
                    processingItemId={processingItemId}
                    onSaveQuantity={handleSaveQuantity}
                    onReject={handleReject}
                    onConfirmOrder={handleConfirmOrder}
                    onContinueToStockManagement={
                        handleContinueToStockManagement
                    }
                />
            )}
        </div>
    );
}

export default AgencyOrders;
