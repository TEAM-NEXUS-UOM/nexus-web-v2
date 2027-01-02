
export type SapReportStatus =
    | "PENDING"
    | "IN_PROGRESS"
    | "ACCEPTED"
    | "REJECTED";

export interface SapReportItem {
    reportItemId: string;
    agencyId: string;
    agencyName: string;
    productId: string;
    productName: string;
    quantity: number;
    duePayment: number;
}

export interface SapReport {
    reportId: string;
    fileName: string;
    reportDate: string;
    status: SapReportStatus;
    uploadedAt: string;
    updatedAt: string;
    items: SapReportItem[];
}

export interface SapReportImportResponse {
    reportId: string;
    fileName: string;
    reportDate: string;
    status: string;
    importedItems: number;
    agencyCount: number;
}

export interface GenerateAgencyOrdersResponse {
    reportId: string;
    generatedOrders: number;
    generatedItems: number;
    status: string;
}
