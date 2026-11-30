
import type {
    AgencyOrder,
    AgencyOrderItem,
} from "../types/agencyOrder.types";

export const mockAgencyOrders: AgencyOrder[] = [
    // Existing November orders - preserve
    {
        orderId: "ORDER001",
        reportId: "SAP001",
        agencyId: "1",
        createdBy: "Kamal",
        status: "CONFIRMED",
        createdAt: "2026-11-24T09:00:00Z",
        updatedAt: "2026-11-24T09:00:00Z",
    },
    {
        orderId: "ORDER002",
        reportId: "SAP001",
        agencyId: "2",
        createdBy: "Kamal",
        status: "DRAFT",
        createdAt: "2026-11-24T09:30:00Z",
        updatedAt: "2026-11-24T09:30:00Z",
    },

    // Historical October orders - SAP003
    {
        orderId: "ORDER003",
        reportId: "SAP003",
        agencyId: "1",
        createdBy: "Kamal",
        status: "HANDED_OVER",
        createdAt: "2026-10-15T09:00:00Z",
        updatedAt: "2026-10-15T14:00:00Z",
    },
    {
        orderId: "ORDER004",
        reportId: "SAP003",
        agencyId: "2",
        createdBy: "Kamal",
        status: "HANDED_OVER",
        createdAt: "2026-10-15T09:30:00Z",
        updatedAt: "2026-10-15T14:30:00Z",
    },
];

export const mockAgencyOrderItems: AgencyOrderItem[] = [
    // Existing November order items - preserve
    {
        orderItemId: "ORDERITEM001",
        orderId: "ORDER001",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789001",
        requestedQty: 500,
        allocatedQty: 300,
    },
    {
        orderItemId: "ORDERITEM002",
        orderId: "ORDER001",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789002",
        requestedQty: 200,
        allocatedQty: 200,
    },
    {
        orderItemId: "ORDERITEM003",
        orderId: "ORDER002",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789003",
        requestedQty: 150,
        allocatedQty: 0,
    },

    // October - ORDER003 - Lanka Distributors
    {
        orderItemId: "ORDERITEM004",
        orderId: "ORDER003",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789001",
        requestedQty: 400,
        allocatedQty: 400,
    },
    {
        orderItemId: "ORDERITEM005",
        orderId: "ORDER003",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789002",
        requestedQty: 150,
        allocatedQty: 150,
    },

    // October - ORDER004 - Kamal Distributors
    {
        orderItemId: "ORDERITEM006",
        orderId: "ORDER004",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789003",
        requestedQty: 250,
        allocatedQty: 250,
    },
    {
        orderItemId: "ORDERITEM007",
        orderId: "ORDER004",
        productId: "p1a2b3c4-e5f6-4789-8123-123456789004",
        requestedQty: 80,
        allocatedQty: 80,
    },
];
