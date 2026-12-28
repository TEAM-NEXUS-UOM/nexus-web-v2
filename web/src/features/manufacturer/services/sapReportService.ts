import type {
    SapReport,
    SapReportItem,
    SapReportItemStock,
} from "../types/sapReport.types";

import {
    mockSapReports,
    mockSapReportItems,
    mockSapReportItemStocks,
} from "../mock/sapReports";

export async function getSapReports(): Promise<SapReport[]> {
    return mockSapReports;
}

export async function getSapReportItems(): Promise<SapReportItem[]> {
    return mockSapReportItems;
}

export async function getSapReportItemStocks(): Promise<SapReportItemStock[]> {
    return mockSapReportItemStocks;
}

export async function getPendingSapReports(): Promise<SapReport[]> {
    return mockSapReports.filter(
        (report) => report.status === "PENDING"
    );
}