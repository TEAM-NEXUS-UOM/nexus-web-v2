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
import type { ManufacturerStock, ManufacturerStockSummary } from "../types/manufacturerStock.types";
import type { StockMovement } from "../types/stockMovement.types";

import StockPageHeader from "../components/stocks/StockPageHeader";
import StockExcelImport from "../components/stocks/StockExcelImport";
import StockSummary from "../components/stocks/StockSummary";
import DailyStockReceiving from "../components/stocks/DailyStockReceiving";
import InventoryOverview, { type StockFilter } from "../components/stocks/InventoryOverview";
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

const STATUS_LABELS: Record<string, string> = {
    IN_STOCK: "In Stock",
    LOW_STOCK: "Low Stock",
    OUT_OF_STOCK: "Out of Stock",
};

const getStockStatus = (item: ManufacturerStock) => {
    if (item.quantityAvailable <= 0) return "OUT_OF_STOCK";
    return item.quantityAvailable <= item.minimumStockLevel ? "LOW_STOCK" : "IN_STOCK";
};

const getStatusLabel = (status: string) => STATUS_LABELS[status] ?? status;

const formatDate = (date?: string | null) => {
    if (!date) return "—";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleString();
};

const errorText = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

const fetchAll = () =>
    Promise.all([getManufacturerStock(), getManufacturerStockSummary(), getStockMovements()]);

const matches = (item: ManufacturerStock, search: string) => {
    const term = search.trim().toLowerCase();
    return !term ||
        item.productName.toLowerCase().includes(term) ||
        item.productCode.toLowerCase().includes(term);
};

const scrollToSection = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function ManufacturingStocks() {
    const { notify } = useManufacturerNotification();

    const [stocks, setStocks] = useState<ManufacturerStock[]>([]);
    const [summary, setSummary] = useState<ManufacturerStockSummary>(EMPTY_SUMMARY);
    const [movements, setMovements] = useState<StockMovement[]>([]);
    const [loading, setLoading] = useState(true);
    const [inventorySearch, setInventorySearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<StockFilter>("ALL");
    const [showProductManagement, setShowProductManagement] = useState(false);

    const [showExcelImport, setShowExcelImport] = useState(false);
    const [showDailyReceiving, setShowDailyReceiving] = useState(false);
    const [dailySearch, setDailySearch] = useState("");
    const [quantityEntries, setQuantityEntries] = useState<Record<string, string>>({});
    const [dailyNote, setDailyNote] = useState("");
    const [savingDailyStock, setSavingDailyStock] = useState(false);

    const [showAddStock, setShowAddStock] = useState(false);
    const [formProductId, setFormProductId] = useState("");
    const [formQuantity, setFormQuantity] = useState("");
    const [formNote, setFormNote] = useState("");
    const [formError, setFormError] = useState("");
    const [savingAddStock, setSavingAddStock] = useState(false);

    const [showManageStock, setShowManageStock] = useState(false);
    const [manageStockProductId, setManageStockProductId] = useState("");
    const [manageStockError, setManageStockError] = useState("");
    const [savingManageStock, setSavingManageStock] = useState(false);

    const [showCorrection, setShowCorrection] = useState(false);
    const [correctionProductId, setCorrectionProductId] = useState("");
    const [correctionError, setCorrectionError] = useState("");
    const [savingCorrection, setSavingCorrection] = useState(false);

    const showLoadError = (error: unknown) => {
        console.error("Failed to load manufacturing stock data:", error);
        notify({ type: "error", message: errorText(error, "Failed to load stock information.") });
    };

    const loadData = async () => {
        try {
            const [stockData, summaryData, movementData] = await fetchAll();
            setStocks(stockData);
            setSummary(summaryData);
            setMovements(movementData);
        } catch (error) {
            showLoadError(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;

        fetchAll()
            .then(([stockData, summaryData, movementData]) => {
                if (!active) return;
                setStocks(stockData);
                setSummary(summaryData);
                setMovements(movementData);
            })
            .catch((error: unknown) => {
                if (!active) return;
                console.error("Failed to load manufacturing stock data:", error);
                notify({ type: "error", message: errorText(error, "Failed to load stock information.") });
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [notify]);

    const filteredDailyStocks = useMemo(
        () => stocks.filter((item) => matches(item, dailySearch)),
        [stocks, dailySearch],
    );

    const filteredInventory = useMemo(
        () => stocks.filter((item) =>
            matches(item, inventorySearch) &&
            (activeFilter === "ALL" || getStockStatus(item) === activeFilter)),
        [stocks, inventorySearch, activeFilter],
    );

    const enteredProductCount = Object.values(quantityEntries).filter((value) => value.trim() !== "").length;
    const totalReceivedQuantity = Object.values(quantityEntries).reduce(
        (total, value) => total + (Number(value) || 0), 0);

    const findStock = (productId: string) => stocks.find((item) => item.productId === productId) ?? null;
    const selectedManageStock = findStock(manageStockProductId);
    const selectedCorrectionStock = findStock(correctionProductId);
    const firstProductId = stocks[0]?.productId ?? "";

    const openAddStockForm = (productId?: string) => {
        setFormProductId(productId ?? firstProductId);
        setFormQuantity("");
        setFormNote("");
        setFormError("");
        setShowAddStock(true);
    };

    const handleAddStockSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError("");
        const quantity = Number(formQuantity);

        if (!formProductId) return setFormError("Please select a product.");
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
            return setFormError("Quantity must be a positive whole number.");
        }
        if (formNote.length > 500) return setFormError("The note cannot exceed 500 characters.");

        setSavingAddStock(true);
        try {
            await receiveManufacturerStock({ productId: formProductId, quantity, note: formNote.trim() || null });
            setShowAddStock(false);
            setFormProductId("");
            setFormQuantity("");
            setFormNote("");
            notify({ type: "success", message: "Manufacturer stock received successfully." });
            await loadData();
        } catch (error) {
            console.error("Failed to add stock:", error);
            setFormError(errorText(error, "Failed to add stock."));
        } finally {
            setSavingAddStock(false);
        }
    };

    const handleSaveDailyStock = async () => {
        const entered = Object.entries(quantityEntries).filter(([, value]) => value.trim() !== "");

        if (entered.length === 0) {
            notify({ type: "warning", message: "Enter a received quantity for at least one product." });
            return;
        }

        const items: { productId: string; quantity: number }[] = [];
        for (const [productId, value] of entered) {
            const quantity = Number(value);
            if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                notify({ type: "error", message: "All entered quantities must be positive whole numbers." });
                return;
            }
            if (!findStock(productId)) {
                notify({ type: "error", message: "A selected product could not be found. Refresh the page and try again." });
                return;
            }
            items.push({ productId, quantity });
        }

        if (dailyNote.length > 500) {
            notify({ type: "error", message: "The note cannot exceed 500 characters." });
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
            notify({ type: "error", message: errorText(error, "Failed to save today's stock.") });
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

    const openManageStock = (productId?: string) => {
        setManageStockProductId(productId ?? firstProductId);
        setManageStockError("");
        setShowManageStock(true);
    };

    const handleMinimumStockSave = async (minimumStockLevel: number) => {
        if (!selectedManageStock) return;
        setSavingManageStock(true);
        setManageStockError("");
        try {
            await updateMinimumStockLevel(selectedManageStock.productId, { minimumStockLevel });
            setShowManageStock(false);
            notify({ type: "success", message: "Minimum stock level updated successfully." });
            await loadData();
        } catch (error) {
            console.error("Minimum stock update failed:", error);
            setManageStockError(errorText(error, "Failed to update minimum stock level."));
        } finally {
            setSavingManageStock(false);
        }
    };

    const openStockCorrection = (productId?: string) => {
        setCorrectionProductId(productId ?? firstProductId);
        setCorrectionError("");
        setShowCorrection(true);
    };

    const handleStockCorrectionSave = async (newQuantityOnHand: number, note: string) => {
        if (!selectedCorrectionStock) return;
        if (newQuantityOnHand < selectedCorrectionStock.quantityReserved) {
            return setCorrectionError("New On Hand quantity cannot be lower than Reserved quantity.");
        }
        if (newQuantityOnHand === selectedCorrectionStock.quantityOnHand) {
            return setCorrectionError("New quantity must be different from the current quantity.");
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
            notify({ type: "success", message: "Stock quantity corrected successfully." });
            await loadData();
        } catch (error) {
            console.error("Stock correction failed:", error);
            setCorrectionError(errorText(error, "Failed to correct stock."));
        } finally {
            setSavingCorrection(false);
        }
    };

    if (loading) {
        return (
            <div className="nx-compat nx-themed flex min-h-[300px] items-center justify-center text-ink">
                <p className="text-sm text-slate-500">Loading manufacturing stocks...</p>
            </div>
        );
    }

    return (
        <div className="nx-compat nx-themed space-y-6 pb-10 text-slate-900">
            <StockPageHeader
                productCount={stocks.length}
                lowStock={summary.lowStockProducts}
                outOfStock={summary.outOfStockProducts}
                onManageProducts={() => setShowProductManagement(true)}
                onReceiveMany={openDailyReceiving}
                onReceiveOne={() => openAddStockForm()}
                onShow={(filter) => {
                    setInventorySearch("");
                    setActiveFilter(filter);
                    scrollToSection("inventory");
                }}
                onHistory={() => scrollToSection("history")}
            />

            {stocks.length === 0 && summary.totalProducts === 0 && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => {
                            setLoading(true);
                            void loadData();
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
                    >
                        Retry Loading
                    </button>
                </div>
            )}

            <StockSummary summary={summary} />

            <div id="inventory">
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
                />
            </div>

            <div id="history">
                <StockMovementHistory movements={movements} formatDate={formatDate} />
            </div>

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
                onClose={() => {
                    if (savingAddStock) return;
                    setShowAddStock(false);
                    setFormError("");
                }}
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
                onQuantityChange={(productId, value) =>
                    setQuantityEntries((previous) => ({ ...previous, [productId]: value }))}
                onNoteChange={setDailyNote}
                onClear={() => {
                    setQuantityEntries({});
                    setDailyNote("");
                }}
                onSave={handleSaveDailyStock}
                onClose={closeDailyReceiving}
                onUploadExcel={() => {
                    setShowDailyReceiving(false);
                    setShowExcelImport(true);
                }}
            />

            <StockExcelImport
                stocks={stocks}
                isOpen={showExcelImport}
                onClose={() => setShowExcelImport(false)}
                onCompleted={loadData}
            />

            <ManageMinimumStockModal
                isOpen={showManageStock}
                stock={selectedManageStock}
                saving={savingManageStock}
                error={manageStockError}
                onClose={() => {
                    if (savingManageStock) return;
                    setShowManageStock(false);
                    setManageStockError("");
                }}
                onSave={handleMinimumStockSave}
            />

            <StockCorrectionModal
                isOpen={showCorrection}
                stock={selectedCorrectionStock}
                saving={savingCorrection}
                error={correctionError}
                onClose={() => {
                    if (savingCorrection) return;
                    setShowCorrection(false);
                    setCorrectionError("");
                }}
                onSave={handleStockCorrectionSave}
            />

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