import { apiRequest } from "../../../shared/services/api";

export interface BackendAgencyOrderItem {
    orderItemId: string;
    productId: string;
    productName: string;
    requestedQty: number;
    manufacturerAllocatedQty: number;
    manufacturerAllocationStatus: string;
}

export interface BackendAgencyOrder {
    orderId: string;
    reportId: string;
    reportFileName: string;
    agencyId: string;
    agencyName: string;
    status: string;
    createdAt: string;
    items: BackendAgencyOrderItem[];
}

export interface ManufacturerStock {
    inventoryId: string | null;
    productId: string;
    productCode: string;
    productName: string;
    unitOfMeasure: string;
    quantityOnHand: number;
    quantityReserved: number;
    quantityAvailable: number;
    minimumStockLevel: number;
    lowStock: boolean;
    updatedAt: string | null;
}

export interface ConfirmSapReportResponse {
    reportId: string;
    confirmedOrders: number;
    status: string;
    message: string;
}

export interface AllocationResponse {
    orderItemId: string;
    productId: string;
    productName: string;
    requestedQty: number;
    quantityOnHand: number;
    quantityReserved: number;
    quantityAvailable: number;
    shortageQty: number;
    allocatedQty: number;
    allocationStatus: string;
    message: string;
}

export async function getManagementAgencyOrders(): Promise<BackendAgencyOrder[]> {
    return apiRequest<BackendAgencyOrder[]>(
        "/api/manufacturer/agency-orders",
    );
}

export async function getManagementManufacturerStock(): Promise<ManufacturerStock[]> {
    return apiRequest<ManufacturerStock[]>(
        "/api/manufacturer/stock",
    );
}

export async function updateAgencyOrderItemQuantity(
    itemId: string,
    requestedQty: number,
): Promise<BackendAgencyOrderItem> {
    return apiRequest<BackendAgencyOrderItem>(
        `/api/manufacturer/agency-order-items/${encodeURIComponent(itemId)}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ requestedQty }),
        },
    );
}

export async function confirmManagementAgencyOrder(
    orderId: string,
): Promise<BackendAgencyOrder> {
    return apiRequest<BackendAgencyOrder>(
        `/api/manufacturer/agency-orders/${encodeURIComponent(orderId)}/confirm`,
        {
            method: "PATCH",
        },
    );
}

export async function confirmManagementSapReport(
    reportId: string,
): Promise<ConfirmSapReportResponse> {
    return apiRequest<ConfirmSapReportResponse>(
        `/api/manufacturer/sap-reports/${encodeURIComponent(reportId)}/confirm`,
        {
            method: "PATCH",
        },
    );
}

export async function allocateManagementOrderItem(
    itemId: string,
): Promise<AllocationResponse> {
    return apiRequest<AllocationResponse>(
        `/api/manufacturer/agency-order-items/${encodeURIComponent(itemId)}/allocate`,
        {
            method: "POST",
        },
    );
}

export async function rejectManagementOrderItem(
    itemId: string,
): Promise<AllocationResponse> {
    return apiRequest<AllocationResponse>(
        `/api/manufacturer/agency-order-items/${encodeURIComponent(itemId)}/reject`,
        {
            method: "POST",
        },
    );
}