import { createContext } from "react";

import type {
    ManufacturerNotificationContextValue,
} from "./notification.types";

export const ManufacturerNotificationContext =
    createContext<ManufacturerNotificationContextValue | null>(null);