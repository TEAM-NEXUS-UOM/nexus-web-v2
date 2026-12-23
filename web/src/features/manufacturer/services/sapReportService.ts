import type {
    SapReport,
    SapReportItem,
    SapReportItemStock,
    SapReportStatus,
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

/**
 * Calculates the overall SAP Report status using its agency decisions.
 *
 * Rules:
 * - No agency items              -> PENDING
 * - All agencies pending         -> PENDING
 * - All agencies accepted        -> ACCEPTED
 * - All agencies rejected        -> REJECTED
 * - Mixed or incomplete results -> IN_PROGRESS
 *
 * PARTIALLY_ACCEPTED is still allowed at agency level.
 * It is never returned as an overall SAP Report status.
 */
export function calculateSapReportStatus(
    agencyItems: SapReportItem[]
): SapReportStatus {
    if (agencyItems.length === 0) {
        return "PENDING";
    }

    const allAccepted = agencyItems.every(
        (item) => item.status === "ACCEPTED"
    );

    if (allAccepted) {
        return "ACCEPTED";
    }

    const allRejected = agencyItems.every(
        (item) => item.status === "REJECTED"
    );

    if (allRejected) {
        return "REJECTED";
    }

    const allPending = agencyItems.every(
        (item) => item.status === "PENDING"
    );

    if (allPending) {
        return "PENDING";
    }

    return "IN_PROGRESS";
}