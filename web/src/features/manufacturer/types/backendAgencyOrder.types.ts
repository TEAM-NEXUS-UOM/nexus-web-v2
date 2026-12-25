
export interface BackendAgencyOrderItem {
    orderItemId: string;
    productId: string;
    productName: string;
    requestedQty: number;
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
