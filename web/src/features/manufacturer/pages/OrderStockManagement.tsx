
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import type {
    AgencyOrder,
    AgencyOrderItem,
} from "../../../shared/types/agencyOrder.types";

import {
    getAvailableQuantity,
    type InventoryItem,
} from "../../../shared/types/inventoryItem.types";

import {
    getConfirmedAgencyOrders,
    getAgencyOrderItems,
    updateAgencyOrderItemAllocations,
    validateAgencyOrderItemAllocations,
} from "../services/agencyOrderService";

import {
    getInventory,
    updateReservedQuantities,
} from "../../../shared/services/inventoryItemService";

import { getAllProducts } from "../../../shared/services/productService";
import { getAgencies } from "../../../shared/services/agencyService";

import type { Agency } from "../../../shared/types/agency";
import type { Product } from "../../../shared/types/product.types";

function OrderStockManagement() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // URL parameters
    const requestedOrderId = searchParams.get("orderId") ?? "";
    const requestedReportId = searchParams.get("reportId") ?? "";

    // Data states
    const [confirmedOrders, setConfirmedOrders] = useState<AgencyOrder[]>([]);
    const [orderItemsState, setOrderItemsState] = useState<AgencyOrderItem[]>([]);
    const [inventoryState, setInventoryState] = useState<InventoryItem[]>([]);

    const [products, setProducts] = useState<Product[]>([]);
    const [agencies, setAgencies] = useState<Agency[]>([]);

    // UI states
    const [selectedOrderId, setSelectedOrderId] = useState("");
    const [allocations, setAllocations] = useState<Record<string, number>>({});

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Only show confirmed orders belonging to the requested SAP report.
    // If reportId is not provided, show all confirmed orders.
    const reportOrders = confirmedOrders.filter(
        (order) =>
            !requestedReportId || order.reportId === requestedReportId
    );

    // Load required data through services
    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setLoading(true);
                setErrorMessage("");

                const [
                    orders,
                    orderItems,
                    inventory,
                    agencyList,
                    productList,
                ] = await Promise.all([
                    getConfirmedAgencyOrders(),
                    getAgencyOrderItems(),
                    getInventory(),
                    getAgencies(),
                    getAllProducts(),
                ]);

                if (!active) return;

                setConfirmedOrders(orders);
                setOrderItemsState(orderItems);
                setInventoryState(inventory);
                setProducts(productList);
                setAgencies(agencyList);
            } catch (error) {
                console.error("Failed to load order stock data:", error);

                if (active) {
                    setErrorMessage("Failed to load order stock data.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, []);

    // Keep selected order synchronized with URL parameters.
    // This also handles navigation from Agency Orders with a reportId.
    useEffect(() => {
        if (confirmedOrders.length === 0) return;

        const availableOrders = confirmedOrders.filter(
            (order) =>
                !requestedReportId ||
                order.reportId === requestedReportId
        );

        if (availableOrders.length === 0) {
            setSelectedOrderId("");
            return;
        }

        const matchingOrder = availableOrders.find(
            (order) => order.orderId === requestedOrderId
        );

        const nextOrderId =
            matchingOrder?.orderId ?? availableOrders[0].orderId;

        setSelectedOrderId(nextOrderId);

        // Correct an invalid/missing orderId while preserving reportId.
        if (nextOrderId !== requestedOrderId) {
            setSearchParams(
                {
                    ...(requestedReportId
                        ? { reportId: requestedReportId }
                        : {}),
                    orderId: nextOrderId,
                },
                { replace: true }
            );
        }
    }, [
        confirmedOrders,
        requestedOrderId,
        requestedReportId,
        setSearchParams,
    ]);

    // Selected order
    const selectedOrder = confirmedOrders.find(
        (order) => order.orderId === selectedOrderId
    );

    // Agency related to selected order
    const agency = agencies.find(
        (item) => item.agencyId === selectedOrder?.agencyId
    );

    // Items related to selected order
    const orderItems = orderItemsState.filter(
        (item) => item.orderId === selectedOrderId
    );

    // Handle allocation input changes
    const handleAllocationChange = (
        itemId: string,
        value: number
    ) => {
        setAllocations((previous) => ({
            ...previous,
            [itemId]: value,
        }));
    };

    // Handle order selection
    const handleOrderChange = (orderId: string) => {
        const selected = reportOrders.find(
            (order) => order.orderId === orderId
        );

        if (!selected) return;

        setSelectedOrderId(orderId);

        setSearchParams(
            {
                reportId: selected.reportId,
                orderId: selected.orderId,
            },
            { replace: true }
        );

        setAllocations({});
        setErrorMessage("");
        setSuccessMessage("");
    };

    // Calculate available manufacturing stock for a product.
    // Available = quantityOnHand - reservedQuantity.
    const getProductAvailable = (productId: string): number => {
        return inventoryState
            .filter(
                (stock) =>
                    stock.productId === productId &&
                    stock.isActive !== false
            )
            .reduce(
                (total, stock) =>
                    total + getAvailableQuantity(stock),
                0
            );
    };

    // Save stock allocation
    const handleSaveAllocation = async () => {
        const itemsToUpdate = orderItems.filter(
            (item) => (allocations[item.orderItemId] ?? 0) > 0
        );

        if (itemsToUpdate.length === 0) {
            setErrorMessage(
                "Please enter at least one quantity to allocate."
            );
            setSuccessMessage("");
            return;
        }

        // Group allocation quantities by product.
        const quantitiesByProduct: Record<string, number> = {};

        for (const item of itemsToUpdate) {
            const quantity = allocations[item.orderItemId] ?? 0;
            const remaining = item.requestedQty - item.allocatedQty;

            if (
                !Number.isInteger(quantity) ||
                quantity <= 0 ||
                quantity > remaining
            ) {
                setErrorMessage(
                    `Invalid allocation quantity for ${item.orderItemId}.`
                );
                setSuccessMessage("");
                return;
            }

            quantitiesByProduct[item.productId] =
                (quantitiesByProduct[item.productId] ?? 0) + quantity;
        }

        // Validate total allocation against available stock.
        for (const [productId, quantity] of Object.entries(
            quantitiesByProduct
        )) {
            const available = getProductAvailable(productId);

            if (quantity > available) {
                setErrorMessage(
                    `Insufficient available stock for product ${productId}.`
                );
                setSuccessMessage("");
                return;
            }
        }

        try {
            setSaving(true);
            setErrorMessage("");
            setSuccessMessage("");

            // Validate allocations before changing inventory.
            validateAgencyOrderItemAllocations(allocations);

            // Reserve inventory first.
            await updateReservedQuantities(quantitiesByProduct);

            // Update agency order allocations.
            await updateAgencyOrderItemAllocations(allocations);

            // Reload updated data.
            const [updatedOrderItems, updatedInventory] =
                await Promise.all([
                    getAgencyOrderItems(),
                    getInventory(),
                ]);

            setOrderItemsState(updatedOrderItems);
            setInventoryState(updatedInventory);

            setAllocations({});
            setSuccessMessage(
                "Stock allocation saved successfully."
            );
        } catch (error) {
            console.error("Failed to save stock allocation:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to save stock allocation."
            );
        } finally {
            setSaving(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="p-6 text-slate-600">
                Loading order stock data...
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Page heading */}
            <div className="mb-6">
                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            requestedReportId
                                ? `/manufacturer/agency-orders?reportId=${encodeURIComponent(
                                    requestedReportId
                                )}`
                                : "/manufacturer/agency-orders"
                        )
                    }
                    className="mb-4 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    ← Back to Agency Orders
                </button>

                <h1 className="text-2xl font-bold text-slate-900">
                    Order Stock Management
                </h1>

                <p className="mt-2 text-slate-600">
                    Manage and allocate available manufacturing stock
                    for confirmed agency orders.
                </p>
            </div>

            {/* Select Agency Order */}
            <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">
                    Select Agency Order
                </h2>

                <label className="mb-2 block text-sm font-medium text-slate-700">
                    Confirmed Orders
                </label>

                <select
                    value={selectedOrderId}
                    onChange={(event) =>
                        handleOrderChange(event.target.value)
                    }
                    disabled={reportOrders.length === 0}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100 sm:max-w-md"
                >
                    {reportOrders.map((order) => (
                        <option
                            key={order.orderId}
                            value={order.orderId}
                        >
                            {order.orderId}
                        </option>
                    ))}
                </select>

                {reportOrders.length === 0 && (
                    <p className="mt-3 text-sm text-slate-500">
                        {requestedReportId
                            ? `No confirmed agency orders found for SAP Report ${requestedReportId}.`
                            : "No confirmed agency orders available."}
                    </p>
                )}

                {selectedOrder && (
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <p className="text-sm text-slate-500">
                                Order ID
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {selectedOrder.orderId}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Agency
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {agency?.name ?? "Unknown Agency"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                SAP Report
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {selectedOrder.reportId}
                            </p>
                        </div>
                    </div>
                )}
            </section>

            {/* Order Products */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Order Products
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Review requested quantities, allocated quantities
                        and available manufacturing stock.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                                <th className="px-3 py-3 font-medium">
                                    Product
                                </th>
                                <th className="px-3 py-3 font-medium">
                                    Requested
                                </th>
                                <th className="px-3 py-3 font-medium">
                                    Already Allocated
                                </th>
                                <th className="px-3 py-3 font-medium">
                                    Available Stock
                                </th>
                                <th className="px-3 py-3 font-medium">
                                    Allocate Now
                                </th>
                                <th className="px-3 py-3 font-medium">
                                    Remaining
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {orderItems.map((item) => {
                                const product = products.find(
                                    (product) =>
                                        product.productId === item.productId
                                );

                                const available = getProductAvailable(
                                    item.productId
                                );

                                const remaining =
                                    item.requestedQty - item.allocatedQty;

                                const allocation =
                                    allocations[item.orderItemId] ?? 0;

                                const maximum = Math.min(
                                    remaining,
                                    available
                                );

                                return (
                                    <tr
                                        key={item.orderItemId}
                                        className="border-b border-slate-100"
                                    >
                                        <td className="px-3 py-4">
                                            <p className="font-medium text-slate-800">
                                                {product?.productName ??
                                                    "Unknown Product"}
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                {product?.productCode}
                                            </p>
                                        </td>

                                        <td className="px-3 py-4 text-slate-700">
                                            {item.requestedQty}
                                        </td>

                                        <td className="px-3 py-4 text-slate-700">
                                            {item.allocatedQty}
                                        </td>

                                        <td className="px-3 py-4 font-medium text-slate-700">
                                            {available}
                                        </td>

                                        <td className="px-3 py-4">
                                            <input
                                                type="number"
                                                min="0"
                                                max={maximum}
                                                step="1"
                                                value={allocation}
                                                disabled={
                                                    remaining === 0 ||
                                                    available === 0 ||
                                                    saving
                                                }
                                                onChange={(event) => {
                                                    const value = Number(
                                                        event.target.value
                                                    );

                                                    if (
                                                        value >= 0 &&
                                                        value <= maximum &&
                                                        Number.isInteger(value)
                                                    ) {
                                                        handleAllocationChange(
                                                            item.orderItemId,
                                                            value
                                                        );
                                                    }
                                                }}
                                                className="w-24 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
                                            />
                                        </td>

                                        <td className="px-3 py-4 font-medium text-slate-700">
                                            {remaining}
                                        </td>
                                    </tr>
                                );
                            })}

                            {orderItems.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-3 py-8 text-center text-slate-500"
                                    >
                                        {selectedOrder
                                            ? "No products found for this order."
                                            : "Select a confirmed order to view its products."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Messages and Save Button */}
                <div className="mt-6 flex flex-col items-end gap-3">
                    {errorMessage && (
                        <p className="text-sm text-red-600">
                            {errorMessage}
                        </p>
                    )}

                    {successMessage && (
                        <p className="text-sm text-green-600">
                            {successMessage}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handleSaveAllocation}
                        disabled={
                            saving ||
                            !selectedOrder ||
                            !Object.values(allocations).some(
                                (quantity) => quantity > 0
                            )
                        }
                        className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Allocation"}
                    </button>
                </div>
            </section>
        </div>
    );
}

export default OrderStockManagement;
