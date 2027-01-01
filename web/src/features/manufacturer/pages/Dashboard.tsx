
import { useEffect, useState } from "react";

import {
    getInventory,
} from "../../../shared/services/inventoryItemService";

import {
    getSapReports,
} from "../services/sapReportService";

import {
    getRecentStockMovements,
} from "../services/stockMovementService";

import {
    getAllProducts,
} from "../../../shared/services/productService";

import {
    getAgencies,
} from "../../../shared/services/agencyService";

import {
    getAvailableQuantity,
    type InventoryItem,
} from "../../../shared/types/inventoryItem.types";

import type { SapReport } from "../types/sapReport.types";
import type { StockMovement } from "../types/stockMovement.types";
import type { Product } from "../../../shared/types/product.types";
import type { Agency } from "../../../shared/types/agency";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

function Dashboard() {
    const { notify } = useManufacturerNotification();

    // Data states
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [sapReports, setSapReports] = useState<SapReport[]>([]);
    const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [agencies, setAgencies] = useState<Agency[]>([]);

    // UI states
    const [loading, setLoading] = useState(true);

    // Load dashboard data through services
    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                setLoading(true);

                const [
                    inventoryData,
                    sapReportData,
                    movementData,
                    productData,
                    agencyData,
                ] = await Promise.all([
                    getInventory(),
                    getSapReports(),
                    getRecentStockMovements(4),
                    getAllProducts(),
                    getAgencies(),
                ]);

                setInventory(inventoryData);
                setSapReports(sapReportData);
                setStockMovements(movementData);
                setProducts(productData);
                setAgencies(agencyData);
            } catch (error) {
                console.error("Failed to load dashboard data:", error);

                notify({
                    type: "error",
                    title: "Dashboard Loading Failed",
                    message:
                        error instanceof Error
                            ? error.message
                            : "Failed to load dashboard data.",
                });
            } finally {
                setLoading(false);
            }
        };

        void loadDashboardData();
    }, [notify]);

    // Calculate stock summaries
    const totalAvailable = inventory.reduce(
        (total, item) => total + getAvailableQuantity(item),
        0,
    );

    const totalReserved = inventory.reduce(
        (total, item) => total + item.reservedQuantity,
        0,
    );

    // Count pending SAP reports
    const pendingReports = sapReports.filter(
        (report) => report.status === "PENDING",
    ).length;

    // Find products with low available stock
    const lowStockAlerts = inventory.filter(
        (item) =>
            getAvailableQuantity(item) <= item.reorderLevel,
    ).length;

    // Dashboard summary cards
    const cards = [
        {
            label: "Total Agencies",
            value: agencies.length,
            description: "Registered agencies",
        },
        {
            label: "Total Products",
            value: products.length,
            description: "Manufacturing products",
        },
        {
            label: "Available Stock",
            value: totalAvailable.toLocaleString(),
            description: "Current available units",
        },
        {
            label: "Reserved Stock",
            value: totalReserved.toLocaleString(),
            description: "Stock reserved for orders",
        },
        {
            label: "Pending SAP Reports",
            value: pendingReports,
            description: "Reports awaiting review",
        },
        {
            label: "Low Stock Alerts",
            value: lowStockAlerts,
            description: "Products below minimum level",
        },
    ];

    if (loading) {
        return (
            <div className="p-6">
                <p className="text-slate-600">
                    Loading dashboard...
                </p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Manufacturer Dashboard
                </h1>

                <p className="mt-2 text-slate-600">
                    Overview of manufacturing operations and inventory.
                </p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <p className="text-sm text-slate-500">
                            {card.label}
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-slate-900">
                            {card.value}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {card.description}
                        </p>
                    </div>
                ))}
            </div>

            {/* Recent stock movements */}
            <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">
                    Recent Stock Movements
                </h2>

                <div className="space-y-3">
                    {stockMovements.length === 0 ? (
                        <p className="text-sm text-slate-500">
                            No recent stock movements found.
                        </p>
                    ) : (
                        stockMovements.map((movement) => {
                            const product = products.find(
                                (item) => item.productId === movement.productId,
                            );

                            return (
                                <div
                                    key={movement.movementId}
                                    className="flex items-center justify-between border-b border-slate-100 pb-3"
                                >
                                    <div>
                                        <p className="font-medium text-slate-800">
                                            {product?.productName ?? "Unknown Product"}
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            {movement.movementType.replaceAll("_", " ")}
                                        </p>
                                    </div>

                                    <span className="text-sm font-semibold text-slate-700">
                                        {movement.quantity.toLocaleString()} units
                                    </span>
                                </div>
                            );
                        })
                    )}
                </div>
            </section>
        </div>
    );
}

export default Dashboard;
