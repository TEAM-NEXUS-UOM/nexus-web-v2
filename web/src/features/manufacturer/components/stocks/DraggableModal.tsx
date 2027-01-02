
import { useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import { createPortal } from "react-dom";

interface DraggableModalProps {
    isOpen: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    saving?: boolean;
    children: ReactNode;
    widthClass?: string;
}

export default function DraggableModal({
    isOpen,
    title,
    description,
    onClose,
    saving = false,
    children,
    widthClass = "max-w-xl",
}: DraggableModalProps) {
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const [dragStart, setDragStart] = useState<{
        pointerX: number;
        pointerY: number;
        x: number;
        y: number;
    } | null>(null);

    if (!isOpen) return null;

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest("button")) return;

        event.currentTarget.setPointerCapture(event.pointerId);

        setDragStart({
            pointerX: event.clientX,
            pointerY: event.clientY,
            x: position.x,
            y: position.y,
        });
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!dragStart) return;

        setPosition({
            x: dragStart.x + event.clientX - dragStart.pointerX,
            y: dragStart.y + event.clientY - dragStart.pointerY,
        });
    };

    const handlePointerUp = () => {
        setDragStart(null);
    };

    return createPortal(
        <div className="nx-compat nx-themed fixed inset-0 z-[9998] flex items-center justify-center p-4">
            <button
                type="button"
                aria-label="Close popup"
                onClick={onClose}
                disabled={saving}
                className="absolute inset-0 bg-slate-950/35 backdrop-blur-md disabled:cursor-not-allowed"
            />

            <section
                role="dialog"
                aria-modal="true"
                aria-label={title}
                style={{
                    transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`,
                }}
                className={`fixed left-1/2 top-1/2 flex max-h-[88vh] w-[min(100%,92vw)] ${widthClass} flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl`}
            >
                <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="flex shrink-0 cursor-move touch-none items-center justify-between border-b border-slate-200 px-6 py-4"
                >
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            {title}
                        </h2>

                        {description && (
                            <p className="mt-1 text-sm text-slate-500">
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close"
                        className="cursor-pointer rounded-lg px-2 py-1 text-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
                    >
                        ×
                    </button>
                </div>

                <div className="min-h-0 overflow-y-auto bg-white">
                    {children}
                </div>
            </section>
        </div>,
        document.body
    );
}
