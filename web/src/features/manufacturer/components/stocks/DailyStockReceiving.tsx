import type { ManufacturerStock } from "../../types/manufacturerStock.types";
import DraggableModal from "./DraggableModal";

interface DailyStockReceivingProps {
    visibleStocks: ManufacturerStock[];
    isOpen: boolean;
    search: string;
    quantityEntries: Record<string, string>;
    note: string;
    saving: boolean;
    message: string;
    enteredProductCount: number;
    totalReceivedQuantity: number;
    onSearchChange: (value: string) => void;
    onQuantityChange: (productId: string, value: string) => void;
    onNoteChange: (value: string) => void;
    onClear: () => void;
    onSave: () => void;
    onClose: () => void;
    onUploadExcel: () => void;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

const buttonClass =
    "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

const primaryActionClass =
    "rounded-lg border border-slate-400 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50";

export default function DailyStockReceiving({
    visibleStocks,
    isOpen,
    search,
    quantityEntries,
    note,
    saving,
    message,
    enteredProductCount,
    totalReceivedQuantity,
    onSearchChange,
    onQuantityChange,
    onNoteChange,
    onClear,
    onSave,
    onClose,
    onUploadExcel,
}: DailyStockReceivingProps) {
    return (
        <DraggableModal
            isOpen={isOpen}
            title="Daily Receiving"
            description="Record the quantities received for each product today."
            onClose={onClose}
            saving={saving}
            widthClass="max-w-6xl"
        >
            <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4">
                    <div>
                        <p className="text-sm font-semibold text-slate-800">Have a daily stock sheet?</p>
                        <p className="mt-1 text-xs text-slate-500">
                            Upload an Excel or CSV file, or type the quantities below.
                        </p>
                    </div>
                    <button type="button" onClick={onUploadExcel} disabled={saving} className={buttonClass}>
                        Upload Daily Stock Excel
                    </button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Search product name or code..."
                        aria-label="Search products for daily stock receiving"
                        className={`${inputClass} sm:max-w-sm`}
                    />

                    <div className="text-sm text-slate-500">
                        <span className="font-medium text-slate-800">
                            {enteredProductCount}
                        </span>{" "}
                        product(s) entered
                        <span className="mx-2">·</span>
                        Total quantity:{" "}
                        <span className="font-medium text-slate-800">
                            {totalReceivedQuantity.toLocaleString()}
                        </span>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3 font-medium">Product</th>
                                <th className="px-4 py-3 font-medium">Product Code</th>
                                <th className="px-4 py-3 font-medium">Current Stock</th>
                                <th className="px-4 py-3 font-medium">Quantity Received Today</th>
                                <th className="px-4 py-3 font-medium">Stock After Receiving</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {visibleStocks.map((stock) => {
                                const enteredQuantity =
                                    quantityEntries[stock.productId] ?? "";

                                const validQuantity =
                                    Number(enteredQuantity) || 0;

                                const projectedStock =
                                    stock.quantityOnHand + validQuantity;

                                return (
                                    <tr
                                        key={stock.productId}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-4 py-3 font-medium text-slate-800">
                                            {stock.productName}
                                        </td>

                                        <td className="px-4 py-3 text-slate-500">
                                            {stock.productCode}
                                        </td>

                                        <td className="px-4 py-3 text-slate-700">
                                            {stock.quantityOnHand.toLocaleString()}
                                        </td>

                                        <td className="px-4 py-3">
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={enteredQuantity}
                                                onChange={(event) =>
                                                    onQuantityChange(
                                                        stock.productId,
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Leave blank"
                                                aria-label={`Quantity received today for ${stock.productName}`}
                                                className="w-40 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-slate-500"
                                            />
                                        </td>

                                        <td className="px-4 py-3 font-medium text-slate-800">
                                            {projectedStock.toLocaleString()}
                                        </td>
                                    </tr>
                                );
                            })}

                            {visibleStocks.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-8 text-center text-slate-500"
                                    >
                                        No active products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Optional Note
                    </label>

                    <textarea
                        rows={2}
                        value={note}
                        onChange={(event) => onNoteChange(event.target.value)}
                        maxLength={500}
                        placeholder="Add a note about today's deliveries..."
                        className={inputClass}
                    />
                </div>

                {message && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                    >
                        {message}
                    </div>
                )}

                <div className="flex flex-col justify-end gap-3 border-t border-slate-200 pt-4 sm:flex-row">
                    <button
                        type="button"
                        onClick={onClear}
                        disabled={saving}
                        className={buttonClass}
                    >
                        Clear Entries
                    </button>

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={saving || enteredProductCount === 0}
                        className={primaryActionClass}
                    >
                        {saving ? "Saving..." : "Save Today's Stock"}
                    </button>
                </div>
            </div>
        </DraggableModal>
    );
}