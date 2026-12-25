
import type {
    AgencyOrder,
    AgencyOrderItem,
} from "../../../shared/types/agencyOrder.types";

import { apiRequest } from "../../../shared/services/api";

import type {
    BackendAgencyOrder,
} from "../types/backendAgencyOrder.types";

import {
    mockAgencyOrders,
    mockAgencyOrderItems,
} from "../mock/agencyOrders";

// Existing mock data is preserved for other manufacturer workflows.
let agencyOrders: AgencyOrder[] = [...mockAgencyOrders];
let agencyOrderItems: AgencyOrderItem[] = [...mockAgencyOrderItems];

// Existing mock functions.
export async function getAgencyOrders(): Promise<AgencyOrder[]> {
    return [...agencyOrders];
}

export async function getConfirmedAgencyOrders(): Promise<AgencyOrder[]> {
    return agencyOrders.filter(
        (order) => order.status === "CONFIRMED",
    );
}

export async function getAgencyOrderItems(): Promise<AgencyOrderItem[]> {
    return [...agencyOrderItems];
}

export async function getAgencyOrderItemsByOrderId(
    orderId: string,
): Promise<AgencyOrderItem[]> {
    return agencyOrderItems.filter(
        (item) => item.orderId === orderId,
    );
}

// Existing mock confirmation function.
export async function confirmAgencyOrdersByReport(
    reportId: string,
    feedback: string,
): Promise<AgencyOrder[]> {
    if (!reportId.trim()) {
        throw new Error("SAP Report ID is required.");
    }

    const reportOrders = agencyOrders.filter(
        (order) => order.reportId === reportId,
    );

    if (reportOrders.length === 0) {
        throw new Error("No agency orders found for this SAP Report.");
    }

    const draftOrders = reportOrders.filter(
        (order) => order.status === "DRAFT",
    );

    if (draftOrders.length === 0) {
        throw new Error("There are no draft orders to confirm.");
    }

    const updatedAt = new Date().toISOString();

    agencyOrders = agencyOrders.map((order) => {
        if (
            order.reportId !== reportId ||
            order.status !== "DRAFT"
        ) {
            return order;
        }

        return {
            ...order,
            status: "CONFIRMED",
            updatedAt,
            confirmationFeedback: feedback.trim() || undefined,
        };
    });

    return agencyOrders.filter(
        (order) => order.reportId === reportId,
    );
}

// Existing allocation validation.
export function validateAgencyOrderItemAllocations(
    allocations: Record<string, number>,
): void {
    for (const [orderItemId, quantity] of Object.entries(allocations)) {
        const item = agencyOrderItems.find(
            (orderItem) => orderItem.orderItemId === orderItemId,
        );

        if (!item) {
            throw new Error(`Order item ${orderItemId} was not found.`);
        }

        if (!Number.isInteger(quantity) || quantity < 0) {
            throw new Error(
                `Invalid allocation quantity for ${orderItemId}.`,
            );
        }

        if (quantity > item.requestedQty - item.allocatedQty) {
            throw new Error(
                `Allocation exceeds remaining quantity for ${orderItemId}.`,
            );
        }
    }
}

// Existing mock allocation update.
export async function updateAgencyOrderItemAllocations(
    allocations: Record<string, number>,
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

// NEW: GET /api/manufacturer/agency-orders
// Optional backend status filter, e.g. DRAFT or CONFIRMED.
export async function getBackendAgencyOrders(
    status?: string,
): Promise<BackendAgencyOrder[]> {
    const query = status
        ? `?status=${encodeURIComponent(status)}`
        : "";

    return apiRequest<BackendAgencyOrder[]>(
        `/api/manufacturer/agency-orders${query}`,
    );
}
