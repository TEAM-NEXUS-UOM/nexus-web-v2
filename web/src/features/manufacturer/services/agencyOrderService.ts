
import type {
    AgencyOrder,
    AgencyOrderItem,
} from "../../../shared/types/agencyOrder.types";

import {
    mockAgencyOrders,
    mockAgencyOrderItems,
} from "../mock/agencyOrders";

// Temporary in-memory data store.
// Later, only this service needs to connect to the backend API.
const agencyOrders: AgencyOrder[] = [...mockAgencyOrders];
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


// Validate allocation quantities without changing the data.
export function validateAgencyOrderItemAllocations(
    allocations: Record<string, number>
): void {
    for (const [orderItemId, quantity] of Object.entries(allocations)) {
        const item = agencyOrderItems.find(
            (orderItem) => orderItem.orderItemId === orderItemId
        );

        if (!item) {
            throw new Error(`Order item ${orderItemId} was not found.`);
        }

        if (!Number.isInteger(quantity) || quantity < 0) {
            throw new Error(
                `Invalid allocation quantity for ${orderItemId}.`
            );
        }

        if (quantity > item.requestedQty - item.allocatedQty) {
            throw new Error(
                `Allocation exceeds remaining quantity for ${orderItemId}.`
            );
        }
    }
}

// Update allocations only after all quantities pass validation.
export async function updateAgencyOrderItemAllocations(
    allocations: Record<string, number>
): Promise<void> {
    validateAgencyOrderItemAllocations(allocations);

    agencyOrderItems = agencyOrderItems.map((item) => {
        const quantity = allocations[item.orderItemId] ?? 0;

        return quantity > 0
            ? {
                ...item,
                allocatedQty: item.allocatedQty + quantity,
            }
            : item;
    });
}