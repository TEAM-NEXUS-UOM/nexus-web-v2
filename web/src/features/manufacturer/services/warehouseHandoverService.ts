
import type {
    WarehouseHandover,
    WarehouseHandoverItem,
} from "../../../shared/types/warehouseHandover.types";

import {
    mockWarehouseHandovers,
    mockWarehouseHandoverItems,
} from "../mock/warehouseHandovers";

export async function getWarehouseHandovers(): Promise<WarehouseHandover[]> {
    return mockWarehouseHandovers;
}

export async function getWarehouseHandoverItems(): Promise<WarehouseHandoverItem[]> {
    return mockWarehouseHandoverItems;
}
