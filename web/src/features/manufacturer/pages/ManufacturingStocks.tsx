
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
    getManufacturerStock,
    getManufacturerStockSummary,
    receiveManufacturerStock,
    importManufacturerStock,
    adjustManufacturerStock,
    updateMinimumStockLevel,
} from "../services/manufacturerStockService";

import { getStockMovements } from "../services/stockMovementService";

import type {
    ManufacturerStock,
    ManufacturerStockSummary,
} from "../types/manufacturerStock.types";

import type { StockMovement } from "../types/stockMovement.types";

import StockExcelImport from "../components/stocks/StockExcelImport";
import StockSummary from "../components/stocks/StockSummary";
import DailyStockReceiving from "../components/stocks/DailyStockReceiving";
import InventoryOverview, {
    type StockFilter,
} from "../components/stocks/InventoryOverview";
import StockMovementHistory from "../components/stocks/StockMovementHistory";
import AddStockModal from "../components/stocks/AddStockModal";
import ManageMinimumStockModal from "../components/stocks/ManageMinimumStockModal";
import StockCorrectionModal from "../components/stocks/StockCorrectionModal";
import ProductManagement from "../components/stocks/ProductManagement";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

const EMPTY_SUMMARY: ManufacturerStockSummary = {
    totalProducts: 0,
    totalQuantityOnHand: 0,
    totalQuantityReserved: 0,
    totalQuantityAvailable: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
};

const getStockStatus = (item: ManufacturerStock) => {
    if (item.quantityAvailable <= 0) return "OUT_OF_STOCK";

    if (item.quantityAvailable <= item.minimumStockLevel) {
        return "LOW_STOCK";
    }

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

const formatDate = (date?: string | null) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString();
};

export default function ManufacturingStocks() {
    const { notify } = useManufacturerNotification();

    const [stocks, setStocks] = useState<ManufacturerStock[]>([]);
    const [summary, setSummary] =
        useState<ManufacturerStockSummary>(EMPTY_SUMMARY);
    const [movements, setMovements] = useState<StockMovement[]>([]);

    const [loading, setLoading] = useState(true);

    const [inventorySearch, setInventorySearch] = useState("");
    const [activeFilter, setActiveFilter] =
        useState<StockFilter>("ALL");

    // Product management state.
    const [showProductManagement, setShowProductManagement] =
        useState(false);

    // Daily receiving state.
    const [showDailyReceiving, setShowDailyReceiving] = useState(false);
    const [dailySearch, setDailySearch] = useState("");
    const [quantityEntries, setQuantityEntries] = useState<
        Record<string, string>
    >({});
    const [dailyNote, setDailyNote] = useState("");
    const [savingDailyStock, setSavingDailyStock] = useState(false);

    // Add stock state.
    const [showAddStock, setShowAddStock] = useState(false);
    const [formProductId, setFormProductId] = useState("");
    const [formQuantity, setFormQuantity] = useState("");
    const [formNote, setFormNote] = useState("");
    const [formError, setFormError] = useState("");
    const [savingAddStock, setSavingAddStock] = useState(false);

    // Minimum stock state.
    const [showManageStock, setShowManageStock] = useState(false);
    const [manageStockProductId, setManageStockProductId] = useState("");
    const [manageStockError, setManageStockError] = useState("");
    const [savingManageStock, setSavingManageStock] = useState(false);

    // Stock correction state.
    const [showCorrection, setShowCorrection] = useState(false);
    const [correctionProductId, setCorrectionProductId] = useState("");
    const [correctionError, setCorrectionError] = useState("");
    const [savingCorrection, setSavingCorrection] = useState(false);

    // Load stock, summary and movement data.
    const loadData = async () => {
        try {
            const [stockData, summaryData, movementData] =
                await Promise.all([
                    getManufacturerStock(),
                    getManufacturerStockSummary(),
                    getStockMovements(),
                ]);

            setStocks(stockData);
            setSummary(summaryData);
            setMovements(movementData);

            return true;
        } catch (error) {
            console.error(
                "Failed to load manufacturing stock data:",
                error
            );

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to load stock information.",
            });

            return false;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        const fetchData = async () => {
            try {
                const [stockData, summaryData, movementData] =
                    await Promise.all([
                        getManufacturerStock(),
                        getManufacturerStockSummary(),
                        getStockMovements(),
                    ]);

                if (!active) {
                    return;
                }

                setStocks(stockData);
                setSummary(summaryData);
                setMovements(movementData);
            } catch (error) {
                console.error(
                    "Failed to load manufacturing stock data:",
                    error,
                );

                if (active) {
                    notify({
                        type: "error",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Failed to load stock information.",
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
    }, [notify]);

    const filteredDailyStocks = useMemo(() => {
        const search = dailySearch.trim().toLowerCase();

        if (!search) return stocks;

        return stocks.filter(
            (stock) =>
                stock.productName.toLowerCase().includes(search) ||
                stock.productCode.toLowerCase().includes(search)
        );
    }, [stocks, dailySearch]);

    const enteredProductCount = Object.values(quantityEntries).filter(
        (value) => value.trim() !== ""
    ).length;

    const totalReceivedQuantity = Object.values(quantityEntries).reduce(
        (total, value) => total + (Number(value) || 0),
        0
    );

    const filteredInventory = useMemo(() => {
        const search = inventorySearch.trim().toLowerCase();

        return stocks.filter((item) => {
            const matchesSearch =
                !search ||
                item.productName.toLowerCase().includes(search) ||
                item.productCode.toLowerCase().includes(search);

            const status = getStockStatus(item);

            const matchesFilter =
                activeFilter === "ALL" ||
                status === activeFilter;

            return matchesSearch && matchesFilter;
        });
    }, [stocks, inventorySearch, activeFilter]);

    // Open Add Stock with an optional product preselected.
    const openAddStockForm = (productId?: string) => {
        setFormProductId(
            productId ?? stocks[0]?.productId ?? ""
        );
        setFormQuantity("");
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

        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            setFormError("Quantity must be a positive whole number.");
            return;
        }

        if (formNote.length > 500) {
            setFormError("The note cannot exceed 500 characters.");
            return;
        }

        setSavingAddStock(true);

        try {
            await receiveManufacturerStock({
                productId: formProductId,
                quantity,
                note: formNote.trim() || null,
            });

            setShowAddStock(false);
            setFormProductId("");
            setFormQuantity("");
            setFormNote("");

            notify({
                type: "success",
                message: "Manufacturer stock received successfully.",
            });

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

    const handleDailyQuantityChange = (
        productId: string,
        value: string
    ) => {
        setQuantityEntries((previous) => ({
            ...previous,
            [productId]: value,
        }));
    };

    // Save daily entries through the backend's transactional import endpoint.
    const handleSaveDailyStock = async () => {
        const enteredEntries = Object.entries(quantityEntries).filter(
            ([, value]) => value.trim() !== ""
        );

        if (enteredEntries.length === 0) {
            notify({
                type: "warning",
                message: "Enter a received quantity for at least one product.",
            });
            return;
        }

        const items: { productId: string; quantity: number }[] = [];

        for (const [productId, value] of enteredEntries) {
            const quantity = Number(value);

            if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                notify({
                    type: "error",
                    message: "All entered quantities must be positive whole numbers.",
                });
                return;
            }

            const selectedStock = stocks.find(
                (stock) => stock.productId === productId
            );

            if (!selectedStock) {
                notify({
                    type: "error",
                    message: "A selected product could not be found. Refresh the page and try again.",
                });
                return;
            }

            items.push({ productId, quantity });
        }

        if (dailyNote.length > 500) {
            notify({
                type: "error",
                message: "The note cannot exceed 500 characters.",
            });
            return;
        }

        setSavingDailyStock(true);

        try {
            const result = await importManufacturerStock({
                items,
                fileName: "Daily Stock Receiving",
                note: dailyNote.trim() || null,
            });

            setQuantityEntries({});
            setDailyNote("");

            notify({
                type: "success",
                message: `Successfully saved stock for ${result.savedCount} product(s). Total quantity added: ${result.totalQuantity.toLocaleString()}.`,
            });

            await loadData();
        } catch (error) {
            console.error("Daily stock receiving failed:", error);

            notify({
                type: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Failed to save today's stock.",
            });
        } finally {
            setSavingDailyStock(false);
        }
    };

    const openDailyReceiving = () => {
        setShowAddStock(false);
        setDailySearch("");
        setShowDailyReceiving(true);
    };

    const closeDailyReceiving = () => {
        if (savingDailyStock) return;

        setShowDailyReceiving(false);
        setQuantityEntries({});
        setDailyNote("");
        setDailySearch("");
    };

    // Open Manage Stock with an optional product preselected.
    const openManageStock = (productId?: string) => {
        setManageStockProductId(
            productId ?? stocks[0]?.productId ?? ""
        );
        setManageStockError("");
        setShowManageStock(true);
    };

    const closeManageStock = () => {
        if (savingManageStock) return;
        setShowManageStock(false);
        setManageStockError("");
    };

    const selectedManageStock =
        stocks.find(
            (stock) => stock.productId === manageStockProductId
        ) ?? null;

    const handleMinimumStockSave = async (minimumStockLevel: number) => {
        if (!selectedManageStock) return;

        setSavingManageStock(true);
        setManageStockError("");

        try {
            await updateMinimumStockLevel(
                selectedManageStock.productId,
                { minimumStockLevel }
            );

            setShowManageStock(false);

            notify({
                type: "success",
                message: "Minimum stock level updated successfully.",
            });

            await loadData();
        } catch (error) {
            console.error("Minimum stock update failed:", error);

            setManageStockError(
                error instanceof Error
                    ? error.message
                    : "Failed to update minimum stock level."
            );
        } finally {
            setSavingManageStock(false);
        }
    };

    // Open Stock Correction with an optional product preselected.
    const openStockCorrection = (productId?: string) => {
        setCorrectionProductId(
            productId ?? stocks[0]?.productId ?? ""
        );
        setCorrectionError("");
        setShowCorrection(true);
    };

    const closeCorrection = () => {
        if (savingCorrection) return;
        setShowCorrection(false);
        setCorrectionError("");
    };

    const selectedCorrectionStock =
        stocks.find(
            (stock) => stock.productId === correctionProductId
        ) ?? null;

    const handleStockCorrectionSave = async (
        newQuantityOnHand: number,
        note: string
    ) => {
        if (!selectedCorrectionStock) return;

        if (newQuantityOnHand < selectedCorrectionStock.quantityReserved) {
            setCorrectionError(
                "New On Hand quantity cannot be lower than Reserved quantity."
            );
            return;
        }

        if (newQuantityOnHand === selectedCorrectionStock.quantityOnHand) {
            setCorrectionError(
                "New quantity must be different from the current quantity."
            );
            return;
        }

        setSavingCorrection(true);
        setCorrectionError("");

        try {
            await adjustManufacturerStock({
                productId: selectedCorrectionStock.productId,
                newQuantityOnHand,
                note: note || null,
            });

            setShowCorrection(false);

            notify({
                type: "success",
                message: "Stock quantity corrected successfully.",
            });

            await loadData();
        } catch (error) {
            console.error("Stock correction failed:", error);

            setCorrectionError(
                error instanceof Error
                    ? error.message
                    : "Failed to correct stock."
            );
        } finally {
            setSavingCorrection(false);
        }
    };

    if (loading) {
        return (
            <div className="nx-compat nx-themed flex min-h-[300px] items-center justify-center bg-transparent text-ink">
                <p className="text-sm text-slate-500">
                    Loading manufacturing stocks...
                </p>
            </div>
        );
    }

    return (
        <div className="nx-compat nx-themed space-y-6 pb-10 text-slate-900">
            {/* Retry loading stock data */}
            {stocks.length === 0 && summary.totalProducts === 0 && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => {
                            setLoading(true);
                            void loadData();
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Retry Loading
                    </button>
                </div>
            )}

            {/* Product management button */}
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={() => setShowProductManagement(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800"
                >
                    <span className="text-lg leading-none">+</span>
                    Manage Products
                </button>
            </div>

            <StockSummary summary={summary} />

            <InventoryOverview
                search={inventorySearch}
                activeFilter={activeFilter}
                filteredInventory={filteredInventory}
                onSearchChange={setInventorySearch}
                onFilterChange={setActiveFilter}
                getStatus={getStockStatus}
                getStatusLabel={getStatusLabel}
                onAddStock={openAddStockForm}
                onManageStock={openManageStock}
                onStockCorrection={openStockCorrection}
                uploadAction={
                    <StockExcelImport
                        stocks={stocks}
                        onCompleted={() => {
                            void loadData();
                        }}
                    />
                }
            />

            <StockMovementHistory
                movements={movements}
                formatDate={formatDate}
            />

            <AddStockModal
                isOpen={showAddStock}
                stocks={stocks}
                productId={formProductId}
                quantity={formQuantity}
                note={formNote}
                error={formError}
                saving={savingAddStock}
                onProductChange={setFormProductId}
                onQuantityChange={setFormQuantity}
                onNoteChange={setFormNote}
                onClose={closeAddStockForm}
                onSubmit={handleAddStockSubmit}
                onOpenDailyReceiving={openDailyReceiving}
            />

            <DailyStockReceiving
                visibleStocks={filteredDailyStocks}
                isOpen={showDailyReceiving}
                search={dailySearch}
                quantityEntries={quantityEntries}
                note={dailyNote}
                saving={savingDailyStock}
                message=""
                enteredProductCount={enteredProductCount}
                totalReceivedQuantity={totalReceivedQuantity}
                onSearchChange={setDailySearch}
                onQuantityChange={handleDailyQuantityChange}
                onNoteChange={setDailyNote}
                onClear={() => {
                    setQuantityEntries({});
                    setDailyNote("");
                }}
                onSave={handleSaveDailyStock}
                onClose={closeDailyReceiving}
            />

            <ManageMinimumStockModal
                isOpen={showManageStock}
                stock={selectedManageStock}
                saving={savingManageStock}
                error={manageStockError}
                onClose={closeManageStock}
                onSave={handleMinimumStockSave}
            />

            <StockCorrectionModal
                isOpen={showCorrection}
                stock={selectedCorrectionStock}
                saving={savingCorrection}
                error={correctionError}
                onClose={closeCorrection}
                onSave={handleStockCorrectionSave}
            />

            {/* Draggable Product Management modal */}
            {showProductManagement && (
                <ProductManagement
                    onClose={() => setShowProductManagement(false)}
                    onProductsChanged={async () => {
                        await loadData();
                    }}
                />
            )}
        </div>
    );
}
