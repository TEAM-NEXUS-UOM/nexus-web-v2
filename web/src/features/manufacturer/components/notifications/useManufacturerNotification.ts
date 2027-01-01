import { useContext } from "react";

import { ManufacturerNotificationContext } from "./ManufacturerNotificationContext";

export function useManufacturerNotification() {
    const context = useContext(ManufacturerNotificationContext);

    if (!context) {
        throw new Error(
            "useManufacturerNotification must be used inside ManufacturerNotificationProvider.",
        );
    }

    return context;
}

export default useManufacturerNotification;