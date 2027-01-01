import type {
    ManufacturerNotification,
} from "./notification.types";

import ManufacturerNotificationItem from "./ManufacturerNotificationItem";

interface ManufacturerNotificationContainerProps {
    notifications: ManufacturerNotification[];
    onDismiss: (id: string) => void;
}

function ManufacturerNotificationContainer({
    notifications,
    onDismiss,
}: ManufacturerNotificationContainerProps) {
    if (notifications.length === 0) {
        return null;
    }

    return (
        <div
            className="pointer-events-none fixed right-4 top-4 z-[10000] flex w-[calc(100%-2rem)] max-w-md flex-col gap-3 sm:right-6 sm:top-6"
            aria-label="Manufacturer notifications"
        >
            {notifications.map((notification) => (
                <div
                    key={notification.id}
                    className="pointer-events-auto"
                >
                    <ManufacturerNotificationItem
                        notification={notification}
                        onDismiss={onDismiss}
                    />
                </div>
            ))}
        </div>
    );
}

export default ManufacturerNotificationContainer;