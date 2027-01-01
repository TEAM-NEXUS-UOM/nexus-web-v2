export type ManufacturerNotificationType =
    | "success"
    | "error"
    | "warning"
    | "info";

export interface ManufacturerNotification {
    id: string;
    type: ManufacturerNotificationType;
    title: string;
    message: string;
    duration: number | null;
}

export interface ManufacturerNotificationOptions {
    type: ManufacturerNotificationType;
    title?: string;
    message: string;
    duration?: number | null;
}

export interface ManufacturerNotificationContextValue {
    notify: (options: ManufacturerNotificationOptions) => void;
    dismiss: (id: string) => void;
}