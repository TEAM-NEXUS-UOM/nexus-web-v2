
export interface AgencyOrderItemAllocationResponse {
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
