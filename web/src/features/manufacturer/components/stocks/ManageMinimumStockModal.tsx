import { useState } from "react";
import type { ManufacturerStock } from "../../types/manufacturerStock.types";
import DraggableModal from "./DraggableModal";

interface ManageMinimumStockModalProps {
    isOpen: boolean;
    stock: ManufacturerStock | null;
    saving: boolean;
    error: string;
    onClose: () => void;
    onSave: (minimumStockLevel: number) => void;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

const buttonClass =
    "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50";

interface MinimumStockFormProps {
    stock: ManufacturerStock;
    saving: boolean;
    error: string;
    onClose: () => void;
    onSave: (minimumStockLevel: number) => void;
}

function MinimumStockForm({
    stock,
    saving,
    error,
    onClose,
    onSave,
}: MinimumStockFormProps) {
    const [minimumStock, setMinimumStock] = useState(
        String(stock.minimumStockLevel),
    );

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const value = Number(minimumStock);

        if (!Number.isSafeInteger(value) || value < 0) return;

        onSave(value);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <div className="rounded-lg bg-slate-50 p-4">
                <p className="font-medium text-slate-800">
                    {stock.productName}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                    {stock.productCode}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                    Current On Hand:{" "}
                    <strong>{stock.quantityOnHand.toLocaleString()}</strong>
                </p>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Minimum Stock Level
                </label>

                <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={minimumStock}
                    onChange={(event) =>
                        setMinimumStock(event.target.value)
                    }
                    className={inputClass}
                />

                <p className="mt-1 text-xs text-slate-500">
                    Use zero if no minimum stock threshold is required.
                </p>
            </div>

            {error && (
                <p role="alert" className="text-sm text-red-600">
                    {error}
                </p>
            )}

            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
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
                    className="rounded-lg bg-[#2858a8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Update Minimum Stock"}
                </button>
            </div>
        </form>
    );
}

export default function ManageMinimumStockModal({
    isOpen,
    stock,
    saving,
    error,
    onClose,
    onSave,
}: ManageMinimumStockModalProps) {
    return (
        <DraggableModal
            isOpen={isOpen}
            title="Manage Minimum Stock"
            description="Update the minimum stock threshold for a product."
            onClose={onClose}
            saving={saving}
        >
            {stock && (
                <MinimumStockForm
                    key={stock.productId}
                    stock={stock}
                    saving={saving}
                    error={error}
                    onClose={onClose}
                    onSave={onSave}
                />
            )}
        </DraggableModal>
    );
}