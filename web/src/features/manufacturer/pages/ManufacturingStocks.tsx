import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
    getInventory,
    createInventoryItem,
    receiveStock,
} from "../../../shared/services/inventoryItemService";

import { getAllProducts } from "../../../shared/services/productService";

import {
    getAvailableQuantity,
    type InventoryItem,
} from "../../../shared/types/inventoryItem.types";

import type { Product } from "../../../shared/types/product.types";

import {
    getStockMovements,
    createStockMovement,
} from "../services/stockMovementService";

import type { StockMovement } from "../types/stockMovement.types";
import StockExcelImport from "../components/StockExcelImport";
import StockSummary from "../components/StockSummary";
import DailyStockReceiving from "../components/DailyStockReceiving";

import InventoryOverview, {
    type StockFilter,
} from "../components/InventoryOverview";
import StockMovementHistory from "../components/StockMovementHistory";
import AddStockModal from "../components/AddStockModal";



const getStockStatus = (item: InventoryItem) => {
    const available = getAvailableQuantity(item);

    if (available <= 0) return "OUT_OF_STOCK";
    if (available <= item.reorderLevel) return "LOW_STOCK";

    return "IN_STOCK";
};

const getStatusLabel = (status: string) => {
    switch (status) {
        case "IN_STOCK":
            return "In Stock";
        case "LOW_STOCK":
            return "Low Stock";
        case "OUT_OF_STOCK":
            return "Out of Stock";
        default:
            return status;
    }
};

const formatDate = (date?: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString();
};

const buttonClass =
    "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";


export default function ManufacturingStocks() {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [movements, setMovements] = useState<StockMovement[]>([]);

    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");

    // Inventory overview filters
    const [inventorySearch, setInventorySearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<StockFilter>("ALL");

    // Daily stock receiving
    const [showDailyReceiving, setShowDailyReceiving] = useState(false);
    const [dailySearch, setDailySearch] = useState("");
    const [quantityEntries, setQuantityEntries] = useState<
        Record<string, string>
    >({});
    const [dailyNote, setDailyNote] = useState("");
    const [savingDailyStock, setSavingDailyStock] = useState(false);
    const [dailySaveMessage, setDailySaveMessage] = useState("");

    // Add Stock popup
    const [showAddStock, setShowAddStock] = useState(false);
    const [formProductId, setFormProductId] = useState("");
    const [formQuantity, setFormQuantity] = useState("");
    const [formReorderLevel, setFormReorderLevel] = useState("0");
    const [formNote, setFormNote] = useState("");
    const [formError, setFormError] = useState("");
    const [savingAddStock, setSavingAddStock] = useState(false);

    // Load inventory, products and stock movements
    const loadData = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const [inventoryData, productData, movementData] =
                await Promise.all([
                    getInventory(),
                    getAllProducts(),
                    getStockMovements(),
                ]);

            setInventory(inventoryData);
            setProducts(productData);
            setMovements(movementData);
        } catch (error) {
            console.error("Failed to load manufacturing stock data:", error);

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to load stock information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadData();
    }, []);

    const activeProducts = useMemo(
        () => products.filter((product) => product.isActive),
        [products]
    );

    const defaultWarehouseId = inventory[0]?.warehouseId;

    const inventoryByProduct = useMemo(
        () =>
            Object.fromEntries(
                inventory.map((item) => [item.productId, item.quantityOnHand])
            ),
        [inventory]
    );

    const getProduct = (productId: string) =>
        products.find((product) => product.productId === productId);

    const getInventoryItem = (productId: string) =>
        inventory.find((item) => item.productId === productId);

    // Summary values
    const totalStock = inventory.reduce(
        (total, item) => total + item.quantityOnHand,
        0
    );

    const totalAvailable = inventory.reduce(
        (total, item) => total + getAvailableQuantity(item),
        0
    );

    const lowStockCount = inventory.filter(
        (item) => getStockStatus(item) === "LOW_STOCK"
    ).length;

    const outOfStockCount = inventory.filter(
        (item) => getStockStatus(item) === "OUT_OF_STOCK"
    ).length;

    // Daily Stock Receiving
    const filteredDailyProducts = useMemo(() => {
        const search = dailySearch.trim().toLowerCase();

        if (!search) return activeProducts;

        return activeProducts.filter(
            (product) =>
                product.productName.toLowerCase().includes(search) ||
                product.productCode.toLowerCase().includes(search)
        );
    }, [activeProducts, dailySearch]);

    const enteredProductCount = Object.values(quantityEntries).filter(
        (value) => value.trim() !== ""
    ).length;

    const totalReceivedQuantity = Object.values(quantityEntries).reduce(
        (total, value) => total + (Number(value) || 0),
        0
    );

    const handleDailyQuantityChange = (
        productId: string,
        value: string
    ) => {
        setQuantityEntries((previous) => ({
            ...previous,
            [productId]: value,
        }));

        setDailySaveMessage("");
    };

    const handleSaveDailyStock = async () => {
        setDailySaveMessage("");

        const enteredEntries = Object.entries(quantityEntries).filter(
            ([, value]) => value.trim() !== ""
        );

        if (enteredEntries.length === 0) {
            setDailySaveMessage(
                "Enter a received quantity for at least one product."
            );
            return;
        }

        for (const [productId, value] of enteredEntries) {
            const quantity = Number(value);

            if (!Number.isInteger(quantity) || quantity <= 0) {
                setDailySaveMessage(
                    "All entered quantities must be positive whole numbers."
                );
                return;
            }

            if (!getProduct(productId)) {
                setDailySaveMessage(
                    "A selected product could not be found."
                );
                return;
            }
        }

        const productsWithoutInventory = enteredEntries.filter(
            ([productId]) => !getInventoryItem(productId)
        );

        if (productsWithoutInventory.length > 0 && !defaultWarehouseId) {
            setDailySaveMessage(
                "Cannot create inventory records because no warehouse is available."
            );
            return;
        }

        setSavingDailyStock(true);

        let savedCount = 0;
        const today = new Date().toISOString().slice(0, 10);

        try {
            for (const [productId, value] of enteredEntries) {
                const quantity = Number(value);
                const existingItem = getInventoryItem(productId);

                let updatedItem: InventoryItem;

                if (existingItem) {
                    updatedItem = await receiveStock(
                        existingItem.inventoryItemId,
                        quantity
                    );
                } else {
                    updatedItem = await createInventoryItem({
                        warehouseId: defaultWarehouseId!,
                        productId,
                        quantityOnHand: quantity,
                        reorderLevel: 0,
                    });
                }

                await createStockMovement({
                    productId,
                    performedBy: "MANUFACTURING_ADMIN",
                    movementType: "STOCK_IN",
                    quantity,
                    referenceType: "INVENTORY",
                    referenceId: updatedItem.inventoryItemId,
                    note:
                        dailyNote.trim() ||
                        `Daily stock received on ${today}`,
                });

                savedCount += 1;
            }

            setQuantityEntries({});
            setDailyNote("");
            setDailySaveMessage(
                `Successfully saved stock for ${savedCount} product(s).`
            );

            await loadData();
        } catch (error) {
            console.error("Daily stock receiving failed:", error);

            setDailySaveMessage(
                savedCount > 0
                    ? `${savedCount} product(s) were saved before an error occurred. Check inventory before retrying to avoid duplicate entries.`
                    : error instanceof Error
                        ? error.message
                        : "Failed to save today's stock."
            );

            await loadData();
        } finally {
            setSavingDailyStock(false);
        }
    };

    // Add Stock popup
    const openAddStockForm = () => {
        setFormProductId(activeProducts[0]?.productId ?? "");
        setFormQuantity("");
        setFormReorderLevel("0");
        setFormNote("");
        setFormError("");
        setShowAddStock(true);
    };

    const closeAddStockForm = () => {
        if (savingAddStock) return;

        setShowAddStock(false);
        setFormError("");
    };

    const handleAddStockSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setFormError("");

        if (!formProductId) {
            setFormError("Please select a product.");
            return;
        }

        const quantity = Number(formQuantity);
        const reorderLevel = Number(formReorderLevel);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            setFormError("Quantity must be a positive whole number.");
            return;
        }

        if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
            setFormError(
                "Reorder level must be zero or a positive whole number."
            );
            return;
        }

        const selectedProduct = getProduct(formProductId);

        if (!selectedProduct) {
            setFormError("Selected product could not be found.");
            return;
        }

        setSavingAddStock(true);

        try {
            const existingItem = getInventoryItem(formProductId);

            let updatedItem: InventoryItem;

            if (existingItem) {
                updatedItem = await receiveStock(
                    existingItem.inventoryItemId,
                    quantity
                );
            } else {
                if (!defaultWarehouseId) {
                    throw new Error(
                        "No warehouse is available to create this inventory item."
                    );
                }

                updatedItem = await createInventoryItem({
                    warehouseId: defaultWarehouseId,
                    productId: formProductId,
                    quantityOnHand: quantity,
                    reorderLevel,
                });
            }

            await createStockMovement({
                productId: formProductId,
                performedBy: "MANUFACTURING_ADMIN",
                movementType: "STOCK_IN",
                quantity,
                referenceType: "INVENTORY",
                referenceId: updatedItem.inventoryItemId,
                note: formNote.trim() || "Stock added by Manufacturer Admin",
            });

            setShowAddStock(false);
            setFormProductId("");
            setFormQuantity("");
            setFormReorderLevel("0");
            setFormNote("");

            await loadData();
        } catch (error) {
            console.error("Failed to add stock:", error);

            setFormError(
                error instanceof Error
                    ? error.message
                    : "Failed to add stock."
            );
        } finally {
            setSavingAddStock(false);
        }
    };

    // Inventory overview filters
    const filteredInventory = useMemo(() => {
        const search = inventorySearch.trim().toLowerCase();

        return inventory.filter((item) => {
            const product = getProduct(item.productId);

            const matchesSearch =
                !search ||
                product?.productName.toLowerCase().includes(search) ||
                product?.productCode.toLowerCase().includes(search);

            const status = getStockStatus(item);

            const matchesFilter =
                activeFilter === "ALL" || status === activeFilter;

            return matchesSearch && matchesFilter;
        });
    }, [inventory, inventorySearch, activeFilter, products]);

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-sm text-slate-500">
                    Loading manufacturing stocks...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10">
            {/* Page heading and actions */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">
                        Manufacturing Stocks
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Monitor factory inventory and record received stock.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            setShowDailyReceiving((previous) => !previous)
                        }
                        aria-expanded={showDailyReceiving}
                        className={buttonClass}
                    >
                        {showDailyReceiving
                            ? "Close Daily Stock Receiving"
                            : "Daily Stock Receiving"}
                    </button>

                    <StockExcelImport
                        products={activeProducts}
                        warehouseId={defaultWarehouseId}
                        onCompleted={loadData}
                    />

                    <button
                        type="button"
                        onClick={openAddStockForm}
                        className={buttonClass}
                    >
                        + Add Stock
                    </button>
                </div>
            </div>

            {/* Daily Stock Receiving */}
            {/* Daily Stock Receiving */}
            <DailyStockReceiving
                inventoryByProduct={inventoryByProduct}
                visibleProducts={filteredDailyProducts}
                isOpen={showDailyReceiving}
                search={dailySearch}
                quantityEntries={quantityEntries}
                note={dailyNote}
                saving={savingDailyStock}
                message={dailySaveMessage}
                enteredProductCount={enteredProductCount}
                totalReceivedQuantity={totalReceivedQuantity}
                onSearchChange={setDailySearch}
                onQuantityChange={handleDailyQuantityChange}
                onNoteChange={setDailyNote}
                onClear={() => {
                    setQuantityEntries({});
                    setDailyNote("");
                    setDailySaveMessage("");
                }}
                onSave={handleSaveDailyStock}
                onClose={() => {
                    setShowDailyReceiving(false);
                    setQuantityEntries({});
                    setDailyNote("");
                    setDailySaveMessage("");
                    setDailySearch("");
                }}
            />

            {/* Add Stock Panel */}
            <AddStockModal
                isOpen={showAddStock}
                products={activeProducts}
                productId={formProductId}
                quantity={formQuantity}
                reorderLevel={formReorderLevel}
                note={formNote}
                error={formError}
                saving={savingAddStock}
                onProductChange={setFormProductId}
                onQuantityChange={setFormQuantity}
                onReorderLevelChange={setFormReorderLevel}
                onNoteChange={setFormNote}
                onClose={closeAddStockForm}
                onSubmit={handleAddStockSubmit}
            />

            {/* Error message */}
            {errorMessage && (
                <div className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700">
                    <p className="font-medium">
                        Unable to load stock information
                    </p>

                    <p className="mt-1">{errorMessage}</p>

                    <button
                        type="button"
                        onClick={() => void loadData()}
                        className="mt-3 text-sm font-semibold text-slate-800 underline underline-offset-4 hover:text-slate-600"
                    >
                        Try again
                    </button>
                </div>
            )}


            <StockSummary
                activeProducts={activeProducts}
                totalStock={totalStock}
                totalAvailable={totalAvailable}
                lowStockCount={lowStockCount}
                outOfStockCount={outOfStockCount}
            />
            {/* Inventory Overview */}
            <InventoryOverview
                inventory={inventory}
                products={products}
                search={inventorySearch}
                activeFilter={activeFilter}
                filteredInventory={filteredInventory}
                onSearchChange={setInventorySearch}
                onFilterChange={setActiveFilter}
                getStatus={getStockStatus}
                getStatusLabel={getStatusLabel}
                getAvailable={getAvailableQuantity}
            />

            {/* Stock Movement History */}

            <StockMovementHistory
                movements={movements}
                products={products}
                formatDate={formatDate}
            />
            {/* Add Stock popup */}
            <AddStockModal
                isOpen={showAddStock}
                products={activeProducts}
                productId={formProductId}
                quantity={formQuantity}
                reorderLevel={formReorderLevel}
                note={formNote}
                error={formError}
                saving={savingAddStock}
                onProductChange={setFormProductId}
                onQuantityChange={setFormQuantity}
                onReorderLevelChange={setFormReorderLevel}
                onNoteChange={setFormNote}
                onClose={closeAddStockForm}
                onSubmit={handleAddStockSubmit}
            />
        </div>
    );
}