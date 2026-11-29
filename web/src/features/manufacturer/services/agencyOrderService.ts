
import type {
    AgencyOrder,
    AgencyOrderItem,
} from "../types/agencyOrder.types";

import {
    mockAgencyOrders,
    mockAgencyOrderItems,
} from "../mock/agencyOrders";

// Temporary in-memory data store.
// Later, only this service needs to connect to the backend API.
let agencyOrders: AgencyOrder[] = [...mockAgencyOrders];
let agencyOrderItems: AgencyOrderItem[] = [...mockAgencyOrderItems];

export async function getAgencyOrders(): Promise<AgencyOrder[]> {
    return agencyOrders;
}

export async function getConfirmedAgencyOrders(): Promise<AgencyOrder[]> {
    return agencyOrders.filter((order) => order.status === "CONFIRMED");
}

export async function getAgencyOrderItems(): Promise<AgencyOrderItem[]> {
    return agencyOrderItems;
}

export async function getAgencyOrderItemsByOrderId(
    orderId: string
): Promise<AgencyOrderItem[]> {
    return agencyOrderItems.filter((item) => item.orderId === orderId);
}

export async function updateAgencyOrderItemAllocations(
    allocations: Record<string, number>
): Promise<void> {
    agencyOrderItems = agencyOrderItems.map((item) => {
        const quantity = allocations[item.orderItemId] ?? 0;

        return quantity > 0
            ? { ...item, allocatedQty: item.allocatedQty + quantity }
            : item;
    });
}
