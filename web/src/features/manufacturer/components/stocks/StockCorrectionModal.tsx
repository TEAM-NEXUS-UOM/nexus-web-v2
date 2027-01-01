
import { useState } from "react";
import type { FormEvent } from "react";
import type { ManufacturerStock } from "../../types/manufacturerStock.types";
import DraggableModal from "./DraggableModal";

interface StockCorrectionModalProps {
    isOpen: boolean;
    stock: ManufacturerStock | null;
    saving: boolean;
    error: string;
    onClose: () => void;
    onSave: (newQuantityOnHand: number, note: string) => void;
}

interface StockCorrectionFormProps {
    stock: ManufacturerStock;
    saving: boolean;
    error: string;
    onClose: () => void;
    onSave: (newQuantityOnHand: number, note: string) => void;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

const buttonClass =
    "rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50";

function StockCorrectionForm({
    stock,
    saving,
    error,
    onClose,
    onSave,
}: StockCorrectionFormProps) {
    const [newQuantity, setNewQuantity] = useState(
        String(stock.quantityOnHand),
    );
    const [note, setNote] = useState("");

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const value = Number(newQuantity);

        if (!Number.isSafeInteger(value) || value < 0) return;

        onSave(value, note.trim());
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

                <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                    <div>
                        <p className="text-slate-500">Current On Hand</p>
                        <p className="font-semibold text-slate-800">
                            {stock.quantityOnHand.toLocaleString()}
                        </p>
                    </div>

                    <div>
                        <p className="text-slate-500">Reserved</p>
                        <p className="font-semibold text-slate-800">
                            {stock.quantityReserved.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    New On Hand Quantity
                </label>

                <input
                    type="number"
                    min={stock.quantityReserved}
                    step="1"
                    required
                    value={newQuantity}
                    onChange={(event) =>
                        setNewQuantity(event.target.value)
                    }
                    className={inputClass}
                />

                <p className="mt-1 text-xs text-slate-500">
                    The new quantity cannot be lower than the reserved quantity.
                </p>
            </div>

            <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Correction Note
                </label>

                <textarea
                    rows={3}
                    maxLength={500}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Explain why this correction is required..."
                    className={inputClass}
                />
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
                    {saving ? "Saving..." : "Save Correction"}
                </button>
            </div>
        </form>
    );
}

export default function StockCorrectionModal({
    isOpen,
    stock,
    saving,
    error,
    onClose,
    onSave,
}: StockCorrectionModalProps) {
    return (
        <DraggableModal
            isOpen={isOpen}
            title="Stock Correction"
            description="Correct the recorded On Hand quantity."
            onClose={onClose}
            saving={saving}
        >
            {stock && (
                <StockCorrectionForm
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
