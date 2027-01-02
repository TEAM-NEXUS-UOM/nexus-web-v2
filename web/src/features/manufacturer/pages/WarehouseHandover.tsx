
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

import { getBackendAgencyOrders } from "../services/backendAgencyOrderService";
import { createWarehouseHandover } from "../services/warehouseHandoverService";
import { getManufacturerWarehouses } from "../../../shared/services/warehouseService";

import type { BackendAgencyOrder } from "../types/backendAgencyOrder.types";
import type { WarehouseSummary } from "../../../shared/types/warehouse.types";
import type {
    WarehouseHandover as WarehouseHandoverType,
    CreateWarehouseHandoverRequest,
} from "../../../shared/types/warehouseHandover.types";

interface ReportGroup {
    reportId: string;
    reportFileName: string;
    orders: BackendAgencyOrder[];
}

function formatDate(value: string | null): string {
    if (!value) {
        return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return date.toLocaleString();
}

function WarehouseHandover() {
    const { notify } = useManufacturerNotification();

    const mountedRef = useRef(false);

    const [agencyOrders, setAgencyOrders] = useState<BackendAgencyOrder[]>([]);
    const [warehouses, setWarehouses] = useState<WarehouseSummary[]>([]);

    const [selectedWarehouseId, setSelectedWarehouseId] = useState("");
    const [selectedReportId, setSelectedReportId] = useState("");

    const [latestHandover, setLatestHandover] =
        useState<WarehouseHandoverType | null>(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [loadError, setLoadError] = useState("");

    const loadData = useCallback(async () => {
        try {
            if (mountedRef.current) {
                setLoadError("");
            }

            const [orders, warehouseList] = await Promise.all([
                getBackendAgencyOrders("CONFIRMED"),
                getManufacturerWarehouses(),
            ]);

            if (!mountedRef.current) {
                return false;
            }

            setAgencyOrders(orders);
            setWarehouses(warehouseList);

            setSelectedWarehouseId((currentId) => {
                if (
                    currentId &&
                    warehouseList.some(
                        (warehouse) => warehouse.warehouseId === currentId,
                    )
                ) {
                    return currentId;
                }

                return "";
            });

            setSelectedReportId((currentId) => {
                if (
                    currentId &&
                    orders.some((order) => order.reportId === currentId)
                ) {
                    return currentId;
                }

                return "";
            });

            return true;
        } catch (error) {
            console.error("Failed to load warehouse handover data:", error);

            if (mountedRef.current) {
                const message =
                    error instanceof Error
                        ? error.message
                        : "Failed to load warehouse handover data.";

                setLoadError(message);

                notify({
                    type: "error",
                    message,
                });
            }

            return false;
        } finally {
            if (mountedRef.current) {
                setLoading(false);
            }
        }
    }, [notify]);
    useEffect(() => {
        let active = true;
        mountedRef.current = true;

        const initialize = async () => {
            await Promise.resolve();

            if (active) {
                await loadData();
            }
        };

        void initialize();

        return () => {
            active = false;
            mountedRef.current = false;
        };
    }, [loadData]);

    // Group confirmed agency orders by their SAP report.
    const reportGroups = useMemo<ReportGroup[]>(() => {
        const groups = new Map<string, ReportGroup>();

        agencyOrders.forEach((order) => {
            const reportId = order.reportId;

            if (!reportId) {
                return;
            }

            const existingGroup = groups.get(reportId);

            if (existingGroup) {
                existingGroup.orders.push(order);
            } else {
                groups.set(reportId, {
                    reportId,
                    reportFileName: order.reportFileName || reportId,
                    orders: [order],
                });
            }
        });

        return Array.from(groups.values());
    }, [agencyOrders]);

    const selectedReport = useMemo(
        () =>
            reportGroups.find(
                (group) => group.reportId === selectedReportId,
            ) ?? null,
        [reportGroups, selectedReportId],
    );

    // Selecting a report automatically selects every order in that report.
    const selectedOrders = useMemo(
        () => selectedReport?.orders ?? [],
        [selectedReport],
    );

    const selectedOrderIds = useMemo(
        () => selectedOrders.map((order) => order.orderId),
        [selectedOrders],
    );

    const selectedItemCount = useMemo(
        () =>
            selectedOrders.reduce(
                (total, order) => total + (order.items?.length ?? 0),
                0,
            ),
        [selectedOrders],
    );

    const toggleReport = (reportId: string) => {
        setSelectedReportId((currentId) =>
            currentId === reportId ? "" : reportId,
        );
    };

    const handleCreateHandover = async () => {
        if (!selectedWarehouseId) {
            notify({
                type: "error",
                message: "Please select a warehouse.",
            });
            return;
        }

        if (!selectedReport) {
            notify({
                type: "error",
                message: "Please select an SAP report.",
            });
            return;
        }

        if (selectedOrderIds.length === 0) {
            notify({
                type: "error",
                message: "The selected SAP report has no confirmed orders.",
            });
            return;
        }

        const request: CreateWarehouseHandoverRequest = {
            warehouseId: selectedWarehouseId,
            orderIds: selectedOrderIds,
        };

        try {
            setSubmitting(true);

            const response = await createWarehouseHandover(request);

            if (!mountedRef.current) {
                return;
            }

            setLatestHandover(response);
            setSelectedReportId("");

            notify({
                type: "success",
                message: "Warehouse handover created successfully.",
            });

            await loadData();
        } catch (error) {
            console.error("Failed to create warehouse handover:", error);

            if (mountedRef.current) {
                notify({
                    type: "error",
                    message:
                        error instanceof Error
                            ? error.message
                            : "Failed to create warehouse handover.",
                });
            }
        } finally {
            if (mountedRef.current) {
                setSubmitting(false);
            }
        }
    };

    if (loading) {
        return (
            <div className="p-6 text-sm text-slate-600">
                Loading warehouse handover data...
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            {/* Page heading */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-800">
                        Warehouse Handover
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Send all confirmed agency orders from an SAP report
                        to a warehouse.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadData()}
                    disabled={submitting}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Refresh
                </button>
            </div>

            {/* Load error */}
            {loadError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-medium text-red-700">
                        Unable to load warehouse handover data.
                    </p>

                    <p className="mt-1 text-sm text-red-600">
                        {loadError}
                    </p>

                    <button
                        type="button"
                        onClick={() => void loadData()}
                        disabled={submitting}
                        className="mt-3 rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Confirmed Agency Orders
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-800">
                        {agencyOrders.length}
                    </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Available SAP Reports
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-800">
                        {reportGroups.length}
                    </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Selected Order Items
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-800">
                        {selectedItemCount}
                    </p>
                </div>
            </div>

            {/* Create handover */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                        Create Warehouse Handover
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Select a warehouse and one SAP report. All confirmed
                        orders belonging to that report will be included.
                    </p>
                </div>

                {/* Warehouse selector */}
                <div className="mt-5 max-w-xl">
                    <label
                        htmlFor="warehouse"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        Select Warehouse
                    </label>

                    <select
                        id="warehouse"
                        value={selectedWarehouseId}
                        onChange={(event) =>
                            setSelectedWarehouseId(event.target.value)
                        }
                        disabled={warehouses.length === 0 || submitting}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                    >
                        <option value="">
                            {warehouses.length === 0
                                ? "No active warehouses available"
                                : "Choose a warehouse"}
                        </option>

                        {warehouses.map((warehouse) => (
                            <option
                                key={warehouse.warehouseId}
                                value={warehouse.warehouseId}
                            >
                                {warehouse.warehouseName} (
                                {warehouse.warehouseCode})
                            </option>
                        ))}
                    </select>

                    {selectedWarehouseId && (
                        <p className="mt-2 text-xs text-slate-500">
                            {
                                warehouses.find(
                                    (warehouse) =>
                                        warehouse.warehouseId ===
                                        selectedWarehouseId,
                                )?.address
                            }
                        </p>
                    )}
                </div>

                {/* SAP report selection */}
                <div className="mt-7">
                    <div className="mb-3">
                        <h3 className="text-base font-semibold text-slate-800">
                            Confirmed SAP Reports
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                            Select one report. Individual orders cannot be
                            handed over separately.
                        </p>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50">
                                <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="w-12 px-4 py-3">
                                        Select
                                    </th>

                                    <th className="px-4 py-3">
                                        SAP Report
                                    </th>

                                    <th className="px-4 py-3">
                                        Report ID
                                    </th>

                                    <th className="px-4 py-3">
                                        Confirmed Orders
                                    </th>

                                    <th className="px-4 py-3">
                                        Total Items
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {reportGroups.map((group) => {
                                    const checked =
                                        selectedReportId === group.reportId;

                                    const itemCount = group.orders.reduce(
                                        (total, order) =>
                                            total +
                                            (order.items?.length ?? 0),
                                        0,
                                    );

                                    return (
                                        <tr
                                            key={group.reportId}
                                            onClick={() =>
                                                !submitting &&
                                                toggleReport(group.reportId)
                                            }
                                            className={`cursor-pointer border-b border-slate-100 last:border-0 ${checked
                                                ? "bg-blue-50"
                                                : "hover:bg-slate-50"
                                                }`}
                                        >
                                            <td className="px-4 py-3">
                                                <input
                                                    type="radio"
                                                    name="selectedReport"
                                                    aria-label={`Select report ${group.reportFileName}`}
                                                    checked={checked}
                                                    onChange={() =>
                                                        toggleReport(
                                                            group.reportId,
                                                        )
                                                    }
                                                    onClick={(event) =>
                                                        event.stopPropagation()
                                                    }
                                                    disabled={submitting}
                                                    className="h-4 w-4 border-slate-300"
                                                />
                                            </td>

                                            <td className="px-4 py-3 font-medium text-slate-700">
                                                {group.reportFileName}
                                            </td>

                                            <td className="px-4 py-3 text-slate-600">
                                                <span title={group.reportId}>
                                                    {group.reportId.slice(0, 8)}...
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 text-slate-600">
                                                {group.orders.length}
                                            </td>

                                            <td className="px-4 py-3 text-slate-600">
                                                {itemCount}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {reportGroups.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-slate-500"
                                        >
                                            No confirmed SAP reports are
                                            currently available for handover.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Selected report orders */}
                {selectedReport && (
                    <div className="mt-6 rounded-lg border border-slate-200 p-4">
                        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-base font-semibold text-slate-800">
                                    Selected Report Orders
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    {selectedReport.reportFileName}
                                </p>
                            </div>

                            <span className="text-sm text-slate-600">
                                {selectedOrders.length} orders
                            </span>
                        </div>

                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="px-3 py-3">
                                            Agency
                                        </th>

                                        <th className="px-3 py-3">
                                            Order ID
                                        </th>

                                        <th className="px-3 py-3">
                                            Items
                                        </th>

                                        <th className="px-3 py-3">
                                            Created At
                                        </th>

                                        <th className="px-3 py-3">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {selectedOrders.map((order) => (
                                        <tr
                                            key={order.orderId}
                                            className="border-b border-slate-100 last:border-0"
                                        >
                                            <td className="px-3 py-3 font-medium text-slate-700">
                                                {order.agencyName}
                                            </td>

                                            <td className="px-3 py-3 text-slate-600">
                                                <span title={order.orderId}>
                                                    {order.orderId.slice(0, 8)}...
                                                </span>
                                            </td>

                                            <td className="px-3 py-3 text-slate-600">
                                                {order.items?.length ?? 0}
                                            </td>

                                            <td className="px-3 py-3 text-slate-600">
                                                {formatDate(order.createdAt)}
                                            </td>

                                            <td className="px-3 py-3 text-slate-600">
                                                {order.status}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Selection summary and create button */}
                <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                    <div className="text-sm text-slate-600">
                        <p>
                            Selected Orders:{" "}
                            <span className="font-semibold text-slate-800">
                                {selectedOrders.length}
                            </span>
                        </p>

                        <p className="mt-1">
                            Selected Order Items:{" "}
                            <span className="font-semibold text-slate-800">
                                {selectedItemCount}
                            </span>
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => void handleCreateHandover()}
                        disabled={
                            submitting ||
                            !selectedWarehouseId ||
                            !selectedReport ||
                            selectedOrderIds.length === 0
                        }
                        className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {submitting
                            ? "Creating Handover..."
                            : "Create Handover"}
                    </button>
                </div>
            </section>

            {/* Latest handover created in this session */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800">
                        Latest Handover
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Details returned by the backend when a handover is
                        successfully created. Historical handovers require a
                        backend listing endpoint.
                    </p>
                </div>

                {!latestHandover ? (
                    <div className="mt-5 py-8 text-center text-sm text-slate-500">
                        No handover has been created during this session.
                    </div>
                ) : (
                    <div className="mt-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                <p className="text-xs text-slate-500">
                                    Handover Reference
                                </p>

                                <p className="mt-1 text-sm font-medium text-slate-800">
                                    {latestHandover.handoverReference}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    SAP Report ID
                                </p>

                                <p
                                    className="mt-1 text-sm font-medium text-slate-800"
                                    title={latestHandover.reportId}
                                >
                                    {latestHandover.reportId.slice(0, 8)}...
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Status
                                </p>

                                <p className="mt-1 text-sm font-medium text-slate-800">
                                    {latestHandover.status}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Sent At
                                </p>

                                <p className="mt-1 text-sm text-slate-700">
                                    {formatDate(latestHandover.sentAt)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Received At
                                </p>

                                <p className="mt-1 text-sm text-slate-700">
                                    {formatDate(latestHandover.receivedAt)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Total Handover Items
                                </p>

                                <p className="mt-1 text-sm font-medium text-slate-800">
                                    {latestHandover.items?.length ?? 0}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 overflow-x-auto">
                            <h3 className="mb-3 text-base font-semibold text-slate-800">
                                Handover Item Details
                            </h3>

                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-200 text-slate-500">
                                        <th className="px-3 py-3">
                                            Agency
                                        </th>

                                        <th className="px-3 py-3">
                                            Product
                                        </th>

                                        <th className="px-3 py-3">
                                            Quantity
                                        </th>

                                        <th className="px-3 py-3">
                                            Order ID
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {(latestHandover.items ?? []).map(
                                        (item) => (
                                            <tr
                                                key={item.handoverItemId}
                                                className="border-b border-slate-100 last:border-0"
                                            >
                                                <td className="px-3 py-3 text-slate-700">
                                                    {item.agencyName}
                                                </td>

                                                <td className="px-3 py-3 text-slate-700">
                                                    {item.productName}
                                                </td>

                                                <td className="px-3 py-3 text-slate-700">
                                                    {item.quantity}
                                                </td>

                                                <td className="px-3 py-3 text-slate-500">
                                                    <span title={item.orderId}>
                                                        {item.orderId.slice(0, 8)}...
                                                    </span>
                                                </td>
                                            </tr>
                                        ),
                                    )}

                                    {(!latestHandover.items ||
                                        latestHandover.items.length === 0) && (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="px-3 py-5 text-center text-slate-500"
                                                >
                                                    No items found for this
                                                    handover.
                                                </td>
                                            </tr>
                                        )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}

export default WarehouseHandover;
