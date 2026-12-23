
import type { FormEvent } from "react";
import type { Product } from "../../../shared/types/product.types";

interface AddStockModalProps {
    isOpen: boolean;
    products: Product[];
    productId: string;
    quantity: string;
    reorderLevel: string;
    note: string;
    error: string;
    saving: boolean;
    onProductChange: (value: string) => void;
    onQuantityChange: (value: string) => void;
    onReorderLevelChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onClose: () => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

const buttonClass =
    "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

const primaryActionClass =
    "rounded-lg border border-slate-400 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50";

export default function AddStockModal({
    isOpen,
    products,
    productId,
    quantity,
    reorderLevel,
    note,
    error,
    saving,
    onProductChange,
    onQuantityChange,
    onReorderLevelChange,
    onNoteChange,
    onClose,
    onSubmit,
}: AddStockModalProps) {
    if (!isOpen) return null;

    return (
        <section className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="w-full">
                <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Add Stock
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Manually record stock received for a product.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                        className="rounded-lg px-2 py-1 text-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={onSubmit} className="space-y-4 p-6">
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
                            {products.map((product) => (
                                <option
                                    key={product.productId}
                                    value={product.productId}
                                >
                                    {product.productName} ({product.productCode})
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
                            Reorder Level
                        </label>
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={reorderLevel}
                            onChange={(event) =>
                                onReorderLevelChange(event.target.value)
                            }
                            required
                            className={inputClass}
                        />
                        <p className="mt-1 text-xs text-slate-500">
                            The minimum stock level used to identify products
                            that need restocking.
                        </p>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Optional Note
                        </label>
                        <textarea
                            rows={3}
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
                            disabled={saving}
                            className={primaryActionClass}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}
