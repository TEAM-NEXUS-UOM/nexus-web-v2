
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import type {
    AgencyOrderResponse,
    AgencyOrderItemResponse,
} from "../../../api/types";

import {
    getAgencyOrdersForReport,
    getManufacturerStock,
    confirmAgencyOrder,
    previewReportAllocation,
    confirmReportAllocation,
    rejectAgencyOrderItem,
} from "../services/stockAllocationService";

import type {
    ManufacturerStockResponse,
    ReportAllocationPreviewResponse,
    ItemAllocationPreview,
} from "../services/stockAllocationService";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

export type AllocationAgencyOrderItem = AgencyOrderItemResponse & {
    manufacturerAllocationStatus?: string;
    manufacturerAllocatedQty?: number;
};

export type AgencyGroup = {
    key: string;
    name: string;
    orders: AgencyOrderResponse[];
};

export default function useStockAllocation() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { notify } = useManufacturerNotification();

    const reportId = searchParams.get("reportId");

    const [orders, setOrders] = useState<AgencyOrderResponse[]>([]);
    const [stock, setStock] = useState<ManufacturerStockResponse[]>([]);

    const [preview, setPreview] =
        useState<ReportAllocationPreviewResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        if (!reportId) {
            notify({
                type: "error",
                message:
                    "No SAP report was selected. Return to SAP Requirements and select a report.",
            });

            setOrders([]);
            setStock([]);
            setLoading(false);
            return false;
        }

        try {
            setLoading(true);

            const [orderData, stockData] = await Promise.all([
                getAgencyOrdersForReport(reportId),
                getManufacturerStock(),
            ]);

            setOrders(orderData);
            setStock(stockData);

            return true;
        } catch (error) {
            console.error("Failed to load stock allocation data:", error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to load stock allocation data.",
            });

            return false;
        } finally {
            setLoading(false);
        }
    }, [reportId, notify]);

    // Initial loading.
    useEffect(() => {
        let active = true;

        const fetchData = async () => {
            if (!reportId) {
                if (active) {
                    setOrders([]);
                    setStock([]);
                    setLoading(false);

                    notify({
                        type: "error",
                        message:
                            "No SAP report was selected. Return to SAP Requirements and select a report.",
                    });
                }

                return;
            }

            try {
                const [orderData, stockData] = await Promise.all([
                    getAgencyOrdersForReport(reportId),
                    getManufacturerStock(),
                ]);

                if (active) {
                    setOrders(orderData);
                    setStock(stockData);
                }
            } catch (error) {
                console.error("Failed to load stock allocation data:", error);

                if (active) {
                    notify({
                        type: "error",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Failed to load stock allocation data.",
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
    }, [reportId, notify]);

    const stockByProductId = useMemo(
        () => new Map(stock.map((item) => [item.productId, item])),
        [stock],
    );

    const agencyGroups = useMemo<AgencyGroup[]>(() => {
        const groups = new Map<string, AgencyGroup>();

        orders.forEach((order) => {
            const key =
                order.agencyId ??
                order.agencyName ??
                order.orderId ??
                "unknown";

            if (!groups.has(key)) {
                groups.set(key, {
                    key,
                    name: order.agencyName ?? "Unknown Agency",
                    orders: [],
                });
            }

            groups.get(key)!.orders.push(order);
        });

        return Array.from(groups.values())
            .map((group) => ({
                ...group,
                orders: [...group.orders].sort((a, b) =>
                    (a.orderId ?? "").localeCompare(b.orderId ?? ""),
                ),
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [orders]);

    const allOrdersConfirmed = useMemo(
        () =>
            orders.length > 0 &&
            orders.every((order) => order.status === "CONFIRMED"),
        [orders],
    );

    const totalRequested = useMemo(
        () =>
            orders.reduce(
                (total, order) =>
                    total +
                    (order.items ?? []).reduce(
                        (itemTotal, item) =>
                            itemTotal + (item.requestedQty ?? 0),
                        0,
                    ),
                0,
            ),
        [orders],
    );

    const totalAvailable = useMemo(
        () =>
            stock.reduce(
                (total, item) =>
                    total + (item.quantityAvailable ?? 0),
                0,
            ),
        [stock],
    );

    const previewItemsById = useMemo(() => {
        const result = new Map<string, ItemAllocationPreview>();

        preview?.items.forEach((item) => {
            result.set(item.orderItemId, item);
        });

        return result;
    }, [preview]);

    const getInventoryForItem = useCallback(
        (item: AgencyOrderItemResponse) => {
            if (!item.productId) return undefined;
            return stockByProductId.get(item.productId);
        },
        [stockByProductId],
    );

    const handleConfirmOrder = async (orderId: string) => {
        try {
            setActionLoading(orderId);
            setPreview(null);

            await confirmAgencyOrder(orderId);

            notify({
                type: "success",
                message: "Agency order confirmed successfully.",
            });

            await loadData();
        } catch (error) {
            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to confirm agency order.",
            });
        } finally {
            setActionLoading(null);
        }
    };

    const handlePreviewAllocation = async () => {
        if (!reportId) {
            notify({
                type: "error",
                message: "No SAP report was selected.",
            });
            return;
        }

        if (!allOrdersConfirmed) {
            notify({
                type: "warning",
                message:
                    "All agency orders must be confirmed before previewing allocation.",
            });
            return;
        }

        try {
            setActionLoading("preview");
            setPreview(null);

            const result = await previewReportAllocation(reportId);

            setPreview(result);

            notify({
                type: "success",
                message:
                    "Allocation preview generated. No stock has been reserved yet.",
            });
        } catch (error) {
            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to generate allocation preview.",
            });
        } finally {
            setActionLoading(null);
        }
    };

    const handleConfirmAllocation = async () => {
        if (!reportId || !preview) return;

        const confirmed = window.confirm(
            "Confirm the proposed allocation for every eligible product line in this SAP report? This will reserve manufacturer stock.",
        );

        if (!confirmed) return;

        // Check the preview before confirmation to distinguish a new
        // allocation from one that was already confirmed.
        const hadPendingItems = preview.items.some(
            (item) => item.allocationStatus === "PENDING",
        );

        try {
            setActionLoading("confirm-allocation");

            await confirmReportAllocation(reportId);

            notify({
                type: "success",
                message: hadPendingItems
                    ? "Report-wide allocation confirmed successfully. Stock reservations have been saved."
                    : "This report's allocation was already confirmed. No additional stock was reserved.",
            });

            // Navigate only after the backend confirms allocation.
            navigate(
                `/manufacturer/send-to-warehouse?reportId=${encodeURIComponent(reportId)}`,
            );
        } catch (error) {
            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to confirm report allocation.",
            });
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (itemId: string) => {
        const confirmed = window.confirm(
            "Reject this product line? It will be excluded from the report-wide allocation.",
        );

        if (!confirmed) return;

        try {
            setActionLoading(itemId);
            setPreview(null);

            await rejectAgencyOrderItem(itemId);

            notify({
                type: "success",
                message: "Product line rejected successfully.",
            });

            await loadData();
        } catch (error) {
            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to reject product line.",
            });
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusStyle = (status?: string) => {
        switch (status) {
            case "ALLOCATED":
                return "border-green-200 bg-green-50 text-green-700";
            case "REJECTED":
                return "border-red-200 bg-red-50 text-red-700";
            case "PENDING":
                return "border-amber-200 bg-amber-50 text-amber-700";
            default:
                return "border-slate-200 bg-slate-50 text-slate-600";
        }
    };

    return {
        reportId,
        orders,
        stock,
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
    };
}
