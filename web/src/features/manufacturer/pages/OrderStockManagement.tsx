
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useNavigate,
    useSearchParams,
} from "react-router-dom";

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

/**
 * Additional manufacturer allocation fields.
 * These are kept local so other pages using the shared API type
 * are not affected.
 */
type AllocationAgencyOrderItem = AgencyOrderItemResponse & {
    manufacturerAllocationStatus?: string;
    manufacturerAllocatedQty?: number;
};

type AgencyGroup = {
    key: string;
    name: string;
    orders: AgencyOrderResponse[];
};

function StockAllocation() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const reportId = searchParams.get("reportId");

    const [orders, setOrders] = useState<AgencyOrderResponse[]>([]);
    const [stock, setStock] = useState<ManufacturerStockResponse[]>([]);

    const [preview, setPreview] =
        useState<ReportAllocationPreviewResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const [errorMessage, setErrorMessage] = useState("");
    const [actionMessage, setActionMessage] = useState("");

    const loadData = useCallback(async () => {
        if (!reportId) {
            setErrorMessage(
                "No SAP report was selected. Return to SAP Requirements and select a report.",
            );
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setErrorMessage("");

            const [orderData, stockData] = await Promise.all([
                getAgencyOrdersForReport(reportId),
                getManufacturerStock(),
            ]);

            setOrders(orderData);
            setStock(stockData);
        } catch (error) {
            console.error(
                "Failed to load stock allocation data:",
                error,
            );

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to load stock allocation data.",
            );
        } finally {
            setLoading(false);
        }
    }, [reportId]);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const stockByProductId = useMemo(() => {
        return new Map(
            stock.map((item) => [item.productId, item]),
        );
    }, [stock]);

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

    const allOrdersConfirmed = useMemo(() => {
        return (
            orders.length > 0 &&
            orders.every((order) => order.status === "CONFIRMED")
        );
    }, [orders]);

    const totalRequested = useMemo(() => {
        return orders.reduce((total, order) => {
            return (
                total +
                (order.items ?? []).reduce(
                    (itemTotal, item) =>
                        itemTotal + (item.requestedQty ?? 0),
                    0,
                )
            );
        }, 0);
    }, [orders]);

    const totalAvailable = useMemo(() => {
        return stock.reduce(
            (total, item) => total + (item.quantityAvailable ?? 0),
            0,
        );
    }, [stock]);

    const previewItemsById = useMemo(() => {
        const result = new Map<string, ItemAllocationPreview>();

        preview?.items.forEach((item) => {
            result.set(item.orderItemId, item);
        });

        return result;
    }, [preview]);

    const getInventoryForItem = (
        item: AgencyOrderItemResponse,
    ) => {
        if (!item.productId) {
            return undefined;
        }

        return stockByProductId.get(item.productId);
    };

    const handleConfirmOrder = async (orderId: string) => {
        try {
            setActionLoading(orderId);
            setActionMessage("");
            setErrorMessage("");
            setPreview(null);

            await confirmAgencyOrder(orderId);

            setActionMessage("Agency order confirmed successfully.");

            await loadData();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to confirm agency order.",
            );
        } finally {
            setActionLoading(null);
        }
    };

    const handlePreviewAllocation = async () => {
        if (!reportId) {
            return;
        }

        if (!allOrdersConfirmed) {
            setErrorMessage(
                "All agency orders must be confirmed before previewing allocation.",
            );
            return;
        }

        try {
            setActionLoading("preview");
            setActionMessage("");
            setErrorMessage("");
            setPreview(null);

            const result = await previewReportAllocation(reportId);

            setPreview(result);

            setActionMessage(
                "Allocation preview generated. No stock has been reserved yet.",
            );
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to generate allocation preview.",
            );
        } finally {
            setActionLoading(null);
        }
    };

    const handleConfirmAllocation = async () => {
        if (!reportId || !preview) {
            return;
        }

        const confirmed = window.confirm(
            "Confirm the proposed allocation for every eligible product line in this SAP report? This will reserve manufacturer stock.",
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading("confirm-allocation");
            setActionMessage("");
            setErrorMessage("");

            const result = await confirmReportAllocation(reportId);

            setPreview(result);

            setActionMessage(
                result.alreadyConfirmed
                    ? "This report's allocation was already confirmed. No additional stock was reserved."
                    : "Report-wide allocation confirmed successfully. Stock reservations have been saved.",
            );

            await loadData();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to confirm report allocation.",
            );
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async (itemId: string) => {
        const confirmed = window.confirm(
            "Reject this product line? It will be excluded from the report-wide allocation.",
        );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(itemId);
            setActionMessage("");
            setErrorMessage("");
            setPreview(null);

            await rejectAgencyOrderItem(itemId);

            setActionMessage("Product line rejected successfully.");

            await loadData();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to reject product line.",
            );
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

    if (loading) {
        return (
            <div className="p-6 text-sm text-slate-600">
                Loading stock allocation data...
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page heading */}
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
                        setActionMessage("");
                        void loadData();
                    }}
                    disabled={actionLoading !== null}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    Refresh Data
                </button>
            </div>

            {/* Messages */}
            {errorMessage && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {errorMessage}
                </div>
            )}

            {actionMessage && (
                <div
                    role="status"
                    className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700"
                >
                    {actionMessage}
                </div>
            )}

            {/* Selected report */}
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

            {/* Allocation controls */}
            <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <h2 className="text-sm font-semibold text-blue-900">
                    Report-wide allocation
                </h2>

                <p className="mt-1 text-sm text-blue-800">
                    The system calculates one allocation percentage per
                    product using the combined demand from all eligible
                    agency orders. Preview the proposed quantities before
                    confirming. Preview does not reserve stock.
                </p>

                {!allOrdersConfirmed && orders.length > 0 && (
                    <p className="mt-2 text-sm font-medium text-blue-900">
                        Confirm all DRAFT orders before generating an
                        allocation preview.
                    </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => void handlePreviewAllocation()}
                        disabled={
                            actionLoading !== null ||
                            !allOrdersConfirmed
                        }
                        className="rounded-lg border border-[#2858a8] bg-white px-4 py-2.5 text-sm font-semibold text-[#2858a8] hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {actionLoading === "preview"
                            ? "Generating Preview..."
                            : "Preview Allocation"}
                    </button>

                    <button
                        type="button"
                        onClick={() => void handleConfirmAllocation()}
                        disabled={
                            actionLoading !== null ||
                            !preview ||
                            preview.alreadyConfirmed
                        }
                        className="rounded-lg bg-[#2858a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {actionLoading === "confirm-allocation"
                            ? "Confirming..."
                            : "Confirm Allocation"}
                    </button>
                </div>
            </section>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    label="Agency Orders"
                    value={orders.length}
                />

                <SummaryCard
                    label="Agencies"
                    value={agencyGroups.length}
                />

                <SummaryCard
                    label="Total Requested"
                    value={totalRequested}
                />

                <SummaryCard
                    label="Available Stock"
                    value={totalAvailable}
                />
            </div>

            {/* Allocation preview */}
            {preview && (
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-200 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Allocation Preview
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Proposed product-level allocation
                                    percentages and quantities.
                                </p>
                            </div>

                            {preview.alreadyConfirmed && (
                                <span className="rounded-md border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                    Already Confirmed
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Product-level summary */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Product
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Total Requested
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Available Stock
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Allocation %
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Proposed Allocated
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Unallocated
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {preview.products.map((product) => {
                                    const inventory =
                                        stockByProductId.get(product.productId);

                                    return (
                                        <tr
                                            key={product.productId}
                                            className="border-t border-slate-100"
                                        >
                                            <td className="px-4 py-3 font-medium text-slate-800">
                                                {inventory?.productName ??
                                                    product.productId}
                                            </td>

                                            <td className="px-4 py-3 text-slate-700">
                                                {product.totalRequested.toLocaleString()}
                                            </td>

                                            <td className="px-4 py-3 text-slate-700">
                                                {product.availableStock.toLocaleString()}
                                            </td>

                                            <td className="px-4 py-3 font-semibold text-[#2858a8]">
                                                {product.allocationPercentage.toFixed(2)}%
                                            </td>

                                            <td className="px-4 py-3 font-semibold text-green-700">
                                                {product.proposedAllocatedQty.toLocaleString()}
                                            </td>

                                            <td className="px-4 py-3 font-semibold text-amber-700">
                                                {product.unallocatedQty.toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {preview.products.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-4 py-8 text-center text-slate-500"
                                        >
                                            No eligible product lines were found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Agency-level allocation */}
                    <div className="border-t border-slate-200 p-5">
                        <h3 className="font-semibold text-slate-900">
                            Agency-wise proposed quantities
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Review the proposed allocation for each order
                            before confirming.
                        </p>

                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        <th className="px-3 py-3 font-medium">
                                            Order
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            Product
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            Requested
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            Proposed Allocated
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            Unallocated
                                        </th>
                                        <th className="px-3 py-3 font-medium">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {preview.items.map((item) => {
                                        const order = orders.find(
                                            (entry) =>
                                                entry.orderId === item.orderId,
                                        );

                                        const orderItem = order?.items?.find(
                                            (entry) =>
                                                entry.orderItemId ===
                                                item.orderItemId,
                                        );

                                        const inventory =
                                            stockByProductId.get(item.productId);

                                        return (
                                            <tr
                                                key={item.orderItemId}
                                                className="border-t border-slate-100"
                                            >
                                                <td className="px-3 py-3 text-slate-700">
                                                    <div className="font-medium">
                                                        {order?.agencyName ??
                                                            "Unknown Agency"}
                                                    </div>

                                                    <div className="text-xs text-slate-500">
                                                        {item.orderId}
                                                    </div>
                                                </td>

                                                <td className="px-3 py-3 font-medium text-slate-800">
                                                    {orderItem?.productName ??
                                                        inventory?.productName ??
                                                        item.productId}
                                                </td>

                                                <td className="px-3 py-3 text-slate-700">
                                                    {item.requestedQty.toLocaleString()}
                                                </td>

                                                <td className="px-3 py-3 font-semibold text-green-700">
                                                    {item.proposedAllocatedQty.toLocaleString()}
                                                </td>

                                                <td className="px-3 py-3 font-semibold text-amber-700">
                                                    {item.unallocatedQty.toLocaleString()}
                                                </td>

                                                <td className="px-3 py-3">
                                                    <span
                                                        className={`inline-flex rounded-md border px-2 py-1 text-xs font-medium ${getStatusStyle(item.allocationStatus)}`}
                                                    >
                                                        {item.allocationStatus.replaceAll(
                                                            "_",
                                                            " ",
                                                        )}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {preview.items.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-3 py-6 text-center text-slate-500"
                                            >
                                                No eligible order lines found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}

            {/* Agency orders */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Agency Orders
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Orders are grouped by agency. Each order and its
                        product lines are displayed separately.
                    </p>
                </div>

                {agencyGroups.length === 0 ? (
                    <div className="p-10 text-center">
                        <h3 className="font-semibold text-slate-800">
                            No agency orders found
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Generate agency orders from the selected SAP
                            report before allocating stock.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-6 p-5">
                        {agencyGroups.map((agency) => (
                            <div
                                key={agency.key}
                                className="overflow-hidden rounded-lg border border-slate-200"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
                                    <div>
                                        <h3 className="font-semibold text-slate-900">
                                            {agency.name}
                                        </h3>

                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {agency.orders.length} order(s)
                                        </p>
                                    </div>

                                    <span className="text-xs font-medium text-slate-500">
                                        AGENCY
                                    </span>
                                </div>

                                {agency.orders.map((order) => {
                                    const status = order.status ?? "DRAFT";
                                    const isDraft = status === "DRAFT";
                                    const isConfirmed =
                                        status === "CONFIRMED";

                                    return (
                                        <div
                                            key={order.orderId}
                                            className="border-t border-slate-200"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        Order: {order.orderId}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        SAP Report:{" "}
                                                        {order.reportFileName ??
                                                            reportId}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`rounded-md border px-2.5 py-1 text-xs font-medium ${isConfirmed
                                                                ? "border-green-200 bg-green-50 text-green-700"
                                                                : "border-slate-200 bg-white text-slate-600"
                                                            }`}
                                                    >
                                                        {status.replaceAll(
                                                            "_",
                                                            " ",
                                                        )}
                                                    </span>

                                                    {isDraft && order.orderId && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void handleConfirmOrder(
                                                                    order.orderId!,
                                                                )
                                                            }
                                                            disabled={
                                                                actionLoading !==
                                                                null
                                                            }
                                                            className="rounded-lg bg-[#2858a8] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                                                        >
                                                            {actionLoading ===
                                                                order.orderId
                                                                ? "Confirming..."
                                                                : "Confirm Order"}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="overflow-x-auto">
                                                <table className="w-full min-w-[900px] text-left text-sm">
                                                    <thead>
                                                        <tr className="border-y border-slate-100 bg-white text-slate-500">
                                                            <th className="px-3 py-3 font-medium">
                                                                Product
                                                            </th>
                                                            <th className="px-3 py-3 font-medium">
                                                                Requested
                                                            </th>
                                                            <th className="px-3 py-3 font-medium">
                                                                Available Stock
                                                            </th>
                                                            <th className="px-3 py-3 font-medium">
                                                                Proposed Allocated
                                                            </th>
                                                            <th className="px-3 py-3 font-medium">
                                                                Unallocated
                                                            </th>
                                                            <th className="px-3 py-3 font-medium">
                                                                Status
                                                            </th>
                                                            <th className="px-3 py-3 font-medium">
                                                                Operations
                                                            </th>
                                                        </tr>
                                                    </thead>

                                                    <tbody>
                                                        {(order.items ?? []).map(
                                                            (item) => {
                                                                const allocationItem =
                                                                    item as AllocationAgencyOrderItem;

                                                                const inventory =
                                                                    getInventoryForItem(
                                                                        item,
                                                                    );

                                                                const itemId =
                                                                    item.orderItemId;

                                                                const itemPreview =
                                                                    itemId
                                                                        ? previewItemsById.get(
                                                                            itemId,
                                                                        )
                                                                        : undefined;

                                                                const itemStatus =
                                                                    itemPreview?.allocationStatus ??
                                                                    allocationItem.manufacturerAllocationStatus ??
                                                                    "PENDING";

                                                                return (
                                                                    <tr
                                                                        key={
                                                                            itemId ??
                                                                            `${item.productId}-${item.requestedQty}`
                                                                        }
                                                                        className="border-b border-slate-100"
                                                                    >
                                                                        <td className="px-3 py-4">
                                                                            <p className="font-medium text-slate-800">
                                                                                {item.productName ??
                                                                                    "Unknown Product"}
                                                                            </p>

                                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                                {inventory?.productCode ??
                                                                                    item.productId}
                                                                            </p>
                                                                        </td>

                                                                        <td className="px-3 py-4 text-slate-700">
                                                                            {(
                                                                                item.requestedQty ??
                                                                                0
                                                                            ).toLocaleString()}
                                                                        </td>

                                                                        <td className="px-3 py-4 text-slate-700">
                                                                            {(
                                                                                inventory?.quantityAvailable ??
                                                                                0
                                                                            ).toLocaleString()}
                                                                        </td>

                                                                        <td className="px-3 py-4 font-semibold text-green-700">
                                                                            {itemPreview
                                                                                ? itemPreview.proposedAllocatedQty.toLocaleString()
                                                                                : allocationItem.manufacturerAllocatedQty?.toLocaleString() ??
                                                                                "—"}
                                                                        </td>

                                                                        <td className="px-3 py-4 font-semibold text-amber-700">
                                                                            {itemPreview
                                                                                ? itemPreview.unallocatedQty.toLocaleString()
                                                                                : "—"}
                                                                        </td>

                                                                        <td className="px-3 py-4">
                                                                            <span
                                                                                className={`inline-flex rounded-md border px-2 py-1 text-xs font-medium ${getStatusStyle(itemStatus)}`}
                                                                            >
                                                                                {itemStatus.replaceAll(
                                                                                    "_",
                                                                                    " ",
                                                                                )}
                                                                            </span>
                                                                        </td>

                                                                        <td className="px-3 py-4">
                                                                            {isConfirmed &&
                                                                                itemStatus ===
                                                                                "PENDING" &&
                                                                                itemId && (
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() =>
                                                                                            void handleReject(
                                                                                                itemId,
                                                                                            )
                                                                                        }
                                                                                        disabled={
                                                                                            actionLoading !==
                                                                                            null
                                                                                        }
                                                                                        className="rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                                                    >
                                                                                        Reject
                                                                                    </button>
                                                                                )}

                                                                            {isDraft && (
                                                                                <span className="text-xs text-slate-400">
                                                                                    Confirm order first
                                                                                </span>
                                                                            )}

                                                                            {isConfirmed &&
                                                                                itemStatus !==
                                                                                "PENDING" && (
                                                                                    <span className="text-xs text-slate-400">
                                                                                        No action available
                                                                                    </span>
                                                                                )}
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            },
                                                        )}

                                                        {(order.items ?? [])
                                                            .length === 0 && (
                                                                <tr>
                                                                    <td
                                                                        colSpan={7}
                                                                        className="px-3 py-6 text-center text-slate-500"
                                                                    >
                                                                        No product
                                                                        lines found.
                                                                    </td>
                                                                </tr>
                                                            )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Back button */}
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={() =>
                        navigate("/manufacturer/sap-requirements")
                    }
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    Back to SAP Requirements
                </button>
            </div>
        </div>
    );
}

function SummaryCard({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{label}</p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
                {value.toLocaleString()}
            </p>
        </div>
    );
}

export default StockAllocation;
