import { useEffect } from "react";

import type {
    ManufacturerNotification,
} from "./notification.types";

interface ManufacturerNotificationItemProps {
    notification: ManufacturerNotification;
    onDismiss: (id: string) => void;
}

const notificationStyles = {
    success: {
        border: "border-emerald-200",
        icon: "bg-emerald-50 text-emerald-700",
        title: "text-emerald-800",
        symbol: "✓",
    },
    error: {
        border: "border-red-200",
        icon: "bg-red-50 text-red-700",
        title: "text-red-800",
        symbol: "!",
    },
    warning: {
        border: "border-amber-200",
        icon: "bg-amber-50 text-amber-700",
        title: "text-amber-800",
        symbol: "!",
    },
    info: {
        border: "border-blue-200",
        icon: "bg-blue-50 text-[#2858a8]",
        title: "text-[#2858a8]",
        symbol: "i",
    },
};

function ManufacturerNotificationItem({
    notification,
    onDismiss,
}: ManufacturerNotificationItemProps) {
    const style = notificationStyles[notification.type];

    useEffect(() => {
        if (notification.duration === null) {
            return;
        }

        const timer = window.setTimeout(() => {
            onDismiss(notification.id);
        }, notification.duration);

        return () => window.clearTimeout(timer);
    }, [
        notification.id,
        notification.duration,
        onDismiss,
    ]);

    return (
        <div
            role={notification.type === "error" ? "alert" : "status"}
            aria-live={notification.type === "error" ? "assertive" : "polite"}
            className={`flex w-full items-start gap-3 rounded-xl border bg-white p-4 shadow-lg ${style.border}`}
        >
            <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${style.icon}`}
                aria-hidden="true"
            >
                {style.symbol}
            </div>

            <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold ${style.title}`}>
                    {notification.title}
                </p>

                <p className="mt-1 break-words text-sm leading-5 text-slate-600">
                    {notification.message}
                </p>
            </div>

            <button
                type="button"
                onClick={() => onDismiss(notification.id)}
                aria-label="Close notification"
                className="shrink-0 rounded-md px-1 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
                ×
            </button>
        </div>
    );
}

export default ManufacturerNotificationItem;