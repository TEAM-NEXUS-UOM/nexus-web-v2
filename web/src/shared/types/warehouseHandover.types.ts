export type WarehouseHandoverStatus = string;

export interface WarehouseHandoverItem {
    handoverItemId: string;
    orderItemId: string;
    orderId: string;
    agencyId: string;
    agencyName: string;
    productId: string;
    productName: string;
    quantity: number;
}

export interface WarehouseHandover {
    handoverId: string;
    handoverReference: string;
    reportId: string;
    warehouseId: string;
    status: WarehouseHandoverStatus;
    sentAt: string | null;
    receivedAt: string | null;
    items: WarehouseHandoverItem[];
}

export interface CreateWarehouseHandoverRequest {
    warehouseId: string;
    orderIds: string[];
}