
import { apiRequest } from "../../../shared/services/api";
import type { AgencyOrderResponse } from "../../../api/types";

export interface ManufacturerStockResponse {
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

export interface AgencyOrderItemAllocationResponse {
    orderItemId: string;
    productId: string;
    productName: string;
    requestedQty: number;
    quantityOnHand: number | null;
    quantityReserved: number | null;
    quantityAvailable: number | null;
    shortageQty: number | null;
    allocatedQty: number;
    allocationStatus: string;
    message: string;
}

export interface ProductAllocationPreview {
    productId: string;
    totalRequested: number;
    availableStock: number;
    proposedAllocatedQty: number;
    unallocatedQty: number;
    allocationPercentage: number;
}

export interface ItemAllocationPreview {
    orderId: string;
    orderItemId: string;
    productId: string;
    requestedQty: number;
    proposedAllocatedQty: number;
    unallocatedQty: number;
    allocationStatus: string;
}

export interface ReportAllocationPreviewResponse {
    reportId: string;
    alreadyConfirmed: boolean;
    products: ProductAllocationPreview[];
    items: ItemAllocationPreview[];
}

/**
 * Retrieve agency orders and filter by SAP report ID.
 * Includes DRAFT and CONFIRMED orders.
 */
export async function getAgencyOrdersForReport(
    reportId: string,
): Promise<AgencyOrderResponse[]> {
    const orders = await apiRequest<AgencyOrderResponse[]>(
        "/api/manufacturer/agency-orders",
    );

    return orders.filter((order) => order.reportId === reportId);
}

/**
 * Retrieve manufacturer stock.
 */
export async function getManufacturerStock(): Promise<
    ManufacturerStockResponse[]
> {
    return apiRequest<ManufacturerStockResponse[]>(
        "/api/manufacturer/stock",
    );
}

/**
 * Confirm a DRAFT agency order.
 */
export async function confirmAgencyOrder(
    orderId: string,
): Promise<AgencyOrderResponse> {
    return apiRequest<AgencyOrderResponse>(
        `/api/manufacturer/agency-orders/${encodeURIComponent(orderId)}/confirm`,
        {
            method: "PATCH",
        },
    );
}

/**
 * Preview report-wide allocation.
 * This endpoint must not reserve stock.
 */
export async function previewReportAllocation(
    reportId: string,
): Promise<ReportAllocationPreviewResponse> {
    return apiRequest<ReportAllocationPreviewResponse>(
        `/api/manufacturer/sap-reports/${encodeURIComponent(reportId)}/allocation/preview`,
        {
            method: "POST",
        },
    );
}

/**
 * Confirm report-wide allocation.
 * The backend persists the allocation and reserves stock.
 */
export async function confirmReportAllocation(
    reportId: string,
): Promise<ReportAllocationPreviewResponse> {
    return apiRequest<ReportAllocationPreviewResponse>(
        `/api/manufacturer/sap-reports/${encodeURIComponent(reportId)}/allocation/confirm`,
        {
            method: "POST",
        },
    );
}

/**
 * Reject an individual agency order product line.
 */
export async function rejectAgencyOrderItem(
    itemId: string,
): Promise<AgencyOrderItemAllocationResponse> {
    return apiRequest<AgencyOrderItemAllocationResponse>(
        `/api/manufacturer/agency-order-items/${encodeURIComponent(itemId)}/reject`,
        {
            method: "POST",
        },
    );
}
