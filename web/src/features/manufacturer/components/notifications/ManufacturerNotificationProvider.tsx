import {
    useCallback,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import type {
    ManufacturerNotification,
    ManufacturerNotificationOptions,
} from "./notification.types";

import { ManufacturerNotificationContext } from "./ManufacturerNotificationContext";
import ManufacturerNotificationContainer from "./ManufacturerNotificationContainer";

interface ManufacturerNotificationProviderProps {
    children: ReactNode;
}

const DEFAULT_DURATION = 4500;

function getNotificationTitle(
    type: ManufacturerNotificationOptions["type"],
): string {
    switch (type) {
        case "success":
            return "Success";
        case "error":
            return "Error";
        case "warning":
            return "Warning";
        case "info":
            return "Information";
    }
}

function ManufacturerNotificationProvider({
    children,
}: ManufacturerNotificationProviderProps) {
    const [notifications, setNotifications] = useState<
        ManufacturerNotification[]
    >([]);

    const dismiss = useCallback((id: string) => {
        setNotifications((current) =>
            current.filter((notification) => notification.id !== id),
        );
    }, []);

    const notify = useCallback(
        (options: ManufacturerNotificationOptions) => {
            const notification: ManufacturerNotification = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                type: options.type,
                title: options.title ?? getNotificationTitle(options.type),
                message: options.message,
                duration:
                    options.duration !== undefined
                        ? options.duration
                        : options.type === "error"
                            ? null
                            : DEFAULT_DURATION,
            };

            setNotifications((current) => [
                ...current,
                notification,
            ]);
        },
        [],
    );

    const contextValue = useMemo(
        () => ({
            notify,
            dismiss,
        }),
        [notify, dismiss],
    );

    return (
        <ManufacturerNotificationContext.Provider value={contextValue}>
            {children}

            <ManufacturerNotificationContainer
                notifications={notifications}
                onDismiss={dismiss}
            />
        </ManufacturerNotificationContext.Provider>
    );
}

export default ManufacturerNotificationProvider;