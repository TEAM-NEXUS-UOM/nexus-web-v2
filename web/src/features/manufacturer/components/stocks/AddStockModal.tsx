import type { FormEvent } from "react";
import type { ManufacturerStock } from "../../types/manufacturerStock.types";
import DraggableModal from "./DraggableModal";

interface AddStockModalProps {
    isOpen: boolean;
    stocks: ManufacturerStock[];
    productId: string;
    quantity: string;
    note: string;
    error: string;
    saving: boolean;
    onProductChange: (value: string) => void;
    onQuantityChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onClose: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onOpenDailyReceiving: () => void;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

const buttonClass =
    "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

const primaryActionClass =
    "rounded-lg border border-slate-400 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50";

export default function AddStockModal({
    isOpen,
    stocks,
    productId,
    quantity,
    note,
    error,
    saving,
    onProductChange,
    onQuantityChange,
    onNoteChange,
    onClose,
    onSubmit,
    onOpenDailyReceiving,
}: AddStockModalProps) {
    return (
        <DraggableModal
            isOpen={isOpen}
            title="Add Stock"
            description="Manually record stock received for a product."
            onClose={onClose}
            saving={saving}
        >
            <form onSubmit={onSubmit} className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            Receiving multiple products?
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Use Daily Receiving to enter quantities for several products.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onOpenDailyReceiving}
                        disabled={saving}
                        className={buttonClass}
                    >
                        Daily Receiving
                    </button>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Product
                    </label>

                    <select
                        value={productId}
                        onChange={(event) =>
                            onProductChange(event.target.value)
                        }
                        required
                        className={inputClass}
                    >
                        <option value="">Select a product</option>

                        {stocks.map((stock) => (
                            <option
                                key={stock.productId}
                                value={stock.productId}
                            >
                                {stock.productName} ({stock.productCode})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Quantity to Add
                    </label>

                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={quantity}
                        onChange={(event) =>
                            onQuantityChange(event.target.value)
                        }
                        required
                        placeholder="Enter quantity"
                        className={inputClass}
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Optional Note
                    </label>

                    <textarea
                        rows={3}
                        maxLength={500}
                        value={note}
                        onChange={(event) =>
                            onNoteChange(event.target.value)
                        }
                        placeholder="Add a note..."
                        className={inputClass}
                    />
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-700"
                    >
                        {error}
                    </div>
                )}

                <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-4 sm:flex-row">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className={buttonClass}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving || stocks.length === 0}
                        className={primaryActionClass}
                    >
                        {saving ? "Saving..." : "Save Stock"}
                    </button>
                </div>
            </form>
        </DraggableModal>
    );
}