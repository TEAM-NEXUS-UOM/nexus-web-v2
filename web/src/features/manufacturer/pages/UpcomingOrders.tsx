
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getAgencyOrders,
    getAgencyOrderItems,
} from "../services/agencyOrderService";

import { getAgencies } from "../../../shared/services/agencyService";
import { getAllProducts } from "../../../shared/services/productService";

import type {
    AgencyOrder,
    AgencyOrderItem,
    AgencyOrderStatus,
} from "../../../shared/types/agencyOrder.types";

import type { Agency } from "../../../shared/types/agency";
import type { Product } from "../../../shared/types/product.types";

type StatusFilter = "ALL" | AgencyOrderStatus;

function formatDate(value: string): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown date";
    }

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatStatus(status: string): string {
    return status.replaceAll("_", " ");
}

function StatusBadge({ status }: { status: AgencyOrderStatus }) {
    return (
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {formatStatus(status)}
        </span>
    );
}

function UpcomingOrders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState<AgencyOrder[]>([]);
    const [orderItems, setOrderItems] = useState<AgencyOrderItem[]>([]);
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    const openOrder = (order: AgencyOrder) => {
        if (order.status !== "CONFIRMED") {
            return;
        }

        navigate(
            `/manufacturer/order-stock-management?orderId=${encodeURIComponent(
                order.orderId
            )}`
        );
    };

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            try {
                setLoading(true);
                setErrorMessage("");

                const [
                    orderData,
                    itemData,
                    agencyData,
                    productData,
                ] = await Promise.all([
                    getAgencyOrders(),
                    getAgencyOrderItems(),
                    getAgencies(),
                    getAllProducts(),
                ]);

                if (!active) return;

                setOrders(orderData);
                setOrderItems(itemData);
                setAgencies(agencyData);
                setProducts(productData);
            } catch (error) {
                console.error("Failed to load upcoming orders:", error);

                if (active) {
                    setErrorMessage(
                        "Failed to load upcoming orders. Please try again."
                    );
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

    const orderSummary = useMemo(() => {
        const confirmed = orders.filter(
            (order) => order.status === "CONFIRMED"
        );

        const totalItems = confirmed.reduce((total, order) => {
            return (
                total +
                orderItems.filter(
                    (item) => item.orderId === order.orderId
                ).length
            );
        }, 0);

        const pendingAllocation = confirmed.filter((order) => {
            const items = orderItems.filter(
                (item) => item.orderId === order.orderId
            );

            return items.some(
                (item) => item.allocatedQty < item.requestedQty
            );
        }).length;

        const completedAllocation = confirmed.filter((order) => {
            const items = orderItems.filter(
                (item) => item.orderId === order.orderId
            );

            return (
                items.length > 0 &&
                items.every(
                    (item) => item.allocatedQty >= item.requestedQty
                )
            );
        }).length;

        return {
            confirmed: confirmed.length,
            totalItems,
            pendingAllocation,
            completedAllocation,
        };
    }, [orders, orderItems]);

    const filteredOrders = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return [...orders]
            .filter((order) => {
                const agency = agencies.find(
                    (item) => item.agencyId === order.agencyId
                );

                const matchesSearch =
                    !normalizedSearch ||
                    order.orderId.toLowerCase().includes(normalizedSearch) ||
                    order.reportId.toLowerCase().includes(normalizedSearch) ||
                    (agency?.name ?? "")
                        .toLowerCase()
                        .includes(normalizedSearch);

                const matchesStatus =
                    statusFilter === "ALL" ||
                    order.status === statusFilter;

                return matchesSearch && matchesStatus;
            })
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            );
    }, [orders, agencies, search, statusFilter]);

    const getOrderItems = (orderId: string) =>
        orderItems.filter((item) => item.orderId === orderId);

    const getAgencyName = (agencyId: string) =>
        agencies.find((agency) => agency.agencyId === agencyId)?.name ??
        "Unknown agency";

    const getOrderQuantity = (orderId: string) => {
        return getOrderItems(orderId).reduce(
            (total, item) => total + item.requestedQty,
            0
        );
    };

    const getAllocationProgress = (orderId: string) => {
        const items = getOrderItems(orderId);

        const requested = items.reduce(
            (total, item) => total + item.requestedQty,
            0
        );

        const allocated = items.reduce(
            (total, item) => total + item.allocatedQty,
            0
        );

        return {
            requested,
            allocated,
            remaining: Math.max(requested - allocated, 0),
        };
    };

    const getProductNames = (orderId: string) => {
        const items = getOrderItems(orderId);

        return items.map((item) => {
            const product = products.find(
                (product) => product.productId === item.productId
            );

            return product?.productName ?? "Unknown product";
        });
    };

    if (loading) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
                Loading upcoming orders...
            </div>
        );
    }

    if (errorMessage) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
                <p className="text-sm text-slate-700">{errorMessage}</p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                    Upcoming Orders
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    View and monitor agency orders and their stock allocation
                    progress.
                </p>
            </div>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    title="Confirmed Orders"
                    value={orderSummary.confirmed}
                    description="Orders ready for processing"
                />

                <SummaryCard
                    title="Pending Allocation"
                    value={orderSummary.pendingAllocation}
                    description="Orders with remaining quantities"
                />

                <SummaryCard
                    title="Completed Allocation"
                    value={orderSummary.completedAllocation}
                    description="Orders fully allocated"
                />

                <SummaryCard
                    title="Order Items"
                    value={orderSummary.totalItems}
                    description="Items across confirmed orders"
                />
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Agency Orders
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Select a confirmed order to manage its stock allocation.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search order or agency..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-500 sm:w-64"
                        />

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value as StatusFilter
                                )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-500"
                        >
                            <option value="ALL">All statuses</option>
                            <option value="DRAFT">Draft</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="HANDED_OVER">Handed over</option>
                            <option value="DISPATCHED">Dispatched</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>
                </div>

                {/* Desktop table */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50">
                            <tr className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                <th className="px-5 py-4">Order</th>
                                <th className="px-5 py-4">Agency</th>
                                <th className="px-5 py-4">Created date</th>
                                <th className="px-5 py-4">Products</th>
                                <th className="px-5 py-4">Requested qty</th>
                                <th className="px-5 py-4">Allocation</th>
                                <th className="px-5 py-4">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredOrders.map((order) => {
                                const progress = getAllocationProgress(order.orderId);
                                const productNames = getProductNames(order.orderId);
                                const isClickable = order.status === "CONFIRMED";

                                return (
                                    <tr
                                        key={order.orderId}
                                        onClick={() => openOrder(order)}
                                        onKeyDown={(event) => {
                                            if (
                                                isClickable &&
                                                (event.key === "Enter" ||
                                                    event.key === " ")
                                            ) {
                                                event.preventDefault();
                                                openOrder(order);
                                            }
                                        }}
                                        role={isClickable ? "button" : undefined}
                                        tabIndex={isClickable ? 0 : undefined}
                                        aria-label={
                                            isClickable
                                                ? `Manage order ${order.orderId}`
                                                : undefined
                                        }
                                        className={`transition ${isClickable
                                                ? "cursor-pointer hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-slate-500"
                                                : "cursor-default"
                                            }`}
                                    >
                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-slate-900">
                                                {order.orderId}
                                            </span>

                                            <p className="mt-1 text-xs text-slate-500">
                                                SAP: {order.reportId}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-700">
                                            {getAgencyName(order.agencyId)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-700">
                                                {productNames.length} products
                                            </p>

                                            <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                                                {productNames.join(", ") || "No products"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 font-medium tabular-nums text-slate-700">
                                            {getOrderQuantity(order.orderId).toLocaleString()}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium tabular-nums text-slate-700">
                                                {progress.allocated.toLocaleString()}{" "}
                                                /{" "}
                                                {progress.requested.toLocaleString()}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {progress.remaining.toLocaleString()} remaining
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <StatusBadge status={order.status} />
                                        </td>
                                    </tr>
                                );
                            })}

                            {filteredOrders.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-12 text-center">
                                        <p className="font-medium text-slate-700">
                                            No orders found
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Try changing your search or status filter.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile cards */}
                <div className="divide-y divide-slate-200 md:hidden">
                    {filteredOrders.map((order) => {
                        const progress = getAllocationProgress(order.orderId);
                        const productNames = getProductNames(order.orderId);
                        const isClickable = order.status === "CONFIRMED";

                        return (
                            <article
                                key={order.orderId}
                                onClick={() => openOrder(order)}
                                onKeyDown={(event) => {
                                    if (
                                        isClickable &&
                                        (event.key === "Enter" ||
                                            event.key === " ")
                                    ) {
                                        event.preventDefault();
                                        openOrder(order);
                                    }
                                }}
                                role={isClickable ? "button" : undefined}
                                tabIndex={isClickable ? 0 : undefined}
                                aria-label={
                                    isClickable
                                        ? `Manage order ${order.orderId}`
                                        : undefined
                                }
                                className={`space-y-4 p-5 ${isClickable
                                        ? "cursor-pointer hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-slate-500"
                                        : ""
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-semibold text-slate-900">
                                            {order.orderId}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            SAP: {order.reportId}
                                        </p>
                                    </div>

                                    <StatusBadge status={order.status} />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Agency
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-800">
                                            {getAgencyName(order.agencyId)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Created date
                                        </p>

                                        <p className="mt-1 text-sm text-slate-700">
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Requested quantity
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-800">
                                            {getOrderQuantity(order.orderId).toLocaleString()}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Allocation
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-800">
                                            {progress.allocated.toLocaleString()}{" "}
                                            /{" "}
                                            {progress.requested.toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Products
                                    </p>

                                    <p className="mt-1 text-sm text-slate-700">
                                        {productNames.join(", ") || "No products"}
                                    </p>
                                </div>

                                {isClickable && (
                                    <p className="text-sm font-medium text-slate-700 underline underline-offset-4">
                                        Select to manage order
                                    </p>
                                )}
                            </article>
                        );
                    })}

                    {filteredOrders.length === 0 && (
                        <div className="px-5 py-12 text-center">
                            <p className="font-medium text-slate-700">
                                No orders found
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                Try changing your search or status filter.
                            </p>
                        </div>
                    )}
                </div>

                <div className="border-t border-slate-200 px-5 py-3">
                    <p className="text-xs text-slate-500">
                        Showing {filteredOrders.length} of {orders.length} orders
                    </p>
                </div>
            </section>
        </div>
    );
}

function SummaryCard({
    title,
    value,
    description,
}: {
    title: string;
    value: number;
    description: string;
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
                {title}
            </p>

            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                {value.toLocaleString()}
            </p>

            <p className="mt-2 text-xs text-slate-500">
                {description}
            </p>
        </div>
    );
}

export default UpcomingOrders;
