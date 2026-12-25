
import { apiRequest } from "../../../shared/services/api";

import type {
    SapReport,
    SapReportStatus,
    SapReportImportResponse,
    GenerateAgencyOrdersResponse,
} from "../types/sapReport.types";

// GET /api/manufacturer/sap-reports
export async function getSapReports(): Promise<SapReport[]> {
    return apiRequest<SapReport[]>("/api/manufacturer/sap-reports");
}

// POST /api/manufacturer/sap-reports/import
// Backend expects multipart fields: file and reportDate.
export async function importSapReport(
    file: File,
    reportDate: string,
): Promise<SapReportImportResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("reportDate", reportDate);

    return apiRequest<SapReportImportResponse>(
        "/api/manufacturer/sap-reports/import",
        {
            method: "POST",
            body: formData,
        },
    );
}

// POST /api/manufacturer/sap-reports/{reportId}/generate-orders
export async function generateAgencyOrders(
    reportId: string,
): Promise<GenerateAgencyOrdersResponse> {
    return apiRequest<GenerateAgencyOrdersResponse>(
        `/api/manufacturer/sap-reports/${encodeURIComponent(reportId)}/generate-orders`,
        {
            method: "POST",
        },
    );
}

export async function getPendingSapReports(): Promise<SapReport[]> {
    const reports = await getSapReports();

    return reports.filter((report) => report.status === "PENDING");
}

export function calculateSapReportStatus(
    report: SapReport,
): SapReportStatus {
    return report.status;
}
