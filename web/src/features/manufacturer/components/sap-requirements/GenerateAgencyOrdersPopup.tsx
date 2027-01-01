
import { useRef, useState } from "react";
import type { PointerEvent } from "react";

import type useSapRequirements from "../../hooks/useSapRequirements";

interface GenerateAgencyOrdersPopupProps {
    isOpen: boolean;
    selectedReport: ReturnType<typeof useSapRequirements>["selectedReport"];
    generating: boolean;
    uploading: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function GenerateAgencyOrdersPopup({
    isOpen,
    selectedReport,
    generating,
    uploading,
    onClose,
    onConfirm,
}: GenerateAgencyOrdersPopupProps) {
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const dragRef = useRef({
        active: false,
        startX: 0,
        startY: 0,
        initialX: 0,
        initialY: 0,
    });

    if (!isOpen || !selectedReport) {
        return null;
    }

    // Start dragging the popup
    const handleDragStart = (event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0) return;

        dragRef.current = {
            active: true,
            startX: event.clientX,
            startY: event.clientY,
            initialX: position.x,
            initialY: position.y,
        };

        event.currentTarget.setPointerCapture(event.pointerId);
    };

    // Move popup
    const handleDragMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!dragRef.current.active) return;

        const deltaX = event.clientX - dragRef.current.startX;
        const deltaY = event.clientY - dragRef.current.startY;

        setPosition({
            x: dragRef.current.initialX + deltaX,
            y: dragRef.current.initialY + deltaY,
        });
    };

    // Stop dragging
    const handleDragEnd = () => {
        dragRef.current.active = false;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="generate-orders-title"
                className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
                style={{
                    transform: `translate(${position.x}px, ${position.y}px)`,
                }}
            >
                {/* Draggable Header */}
                <div
                    onPointerDown={handleDragStart}
                    onPointerMove={handleDragMove}
                    onPointerUp={handleDragEnd}
                    onPointerCancel={handleDragEnd}
                    className="flex cursor-grab touch-none items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4 active:cursor-grabbing"
                >
                    <div>
                        <h2
                            id="generate-orders-title"
                            className="font-semibold text-slate-900"
                        >
                            Generate Agency Orders
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Drag this header to move the popup
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={generating}
                        aria-label="Close popup"
                        className="rounded-md p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800 disabled:opacity-50"
                    >
                        ✕
                    </button>
                </div>

                {/* Popup Content */}
                <div className="space-y-4 p-5">
                    <p className="text-sm text-slate-600">
                        Are you sure you want to generate agency orders
                        using this SAP report?
                    </p>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Selected SAP Report
                        </p>

                        <p className="mt-2 break-all text-sm font-semibold text-slate-900">
                            {selectedReport.fileName}
                        </p>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                            <span className="text-sm text-slate-500">
                                Report Items
                            </span>

                            <span className="text-sm font-semibold text-slate-900">
                                {selectedReport.items.length}
                            </span>
                        </div>
                    </div>

                    <p className="text-xs text-slate-500">
                        Agency orders will initially be generated
                        with DRAFT status.
                    </p>
                </div>

                {/* Popup Footer */}
                <div className="flex justify-end gap-3 border-t border-slate-200 bg-white px-5 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={generating}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={generating || uploading}
                        className="rounded-lg bg-[#2858a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {generating
                            ? "Generating..."
                            : "Confirm & Generate"}
                    </button>
                </div>
            </div>
        </div>
    );
}
