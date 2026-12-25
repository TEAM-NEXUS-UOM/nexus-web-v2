
import type { SapReport, SapReportItem } from "../types/sapReport.types";

export const mockSapReports: SapReport[] = [
    {
        reportId: "SAP001",
        fileName: "November_Orders.xlsx",
        reportDate: "2026-11-24",
        status: "PENDING",
        uploadedAt: "2026-11-24T08:30:00Z",
        updatedAt: "2026-11-24T08:30:00Z",
        items: [
            { reportItemId: "ITEM001", agencyId: "1", agencyName: "Lanka Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789001", productName: "p1a2b3c4-e5f6-4789-8123-123456789001", quantity: 500, duePayment: 0 },
            { reportItemId: "ITEM002", agencyId: "1", agencyName: "Lanka Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789002", productName: "p1a2b3c4-e5f6-4789-8123-123456789002", quantity: 200, duePayment: 0 },
            { reportItemId: "ITEM003", agencyId: "1", agencyName: "Lanka Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789003", productName: "p1a2b3c4-e5f6-4789-8123-123456789003", quantity: 100, duePayment: 0 },
            { reportItemId: "ITEM004", agencyId: "2", agencyName: "Kamal Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789001", productName: "p1a2b3c4-e5f6-4789-8123-123456789001", quantity: 300, duePayment: 0 },
            { reportItemId: "ITEM005", agencyId: "2", agencyName: "Kamal Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789004", productName: "p1a2b3c4-e5f6-4789-8123-123456789004", quantity: 150, duePayment: 0 },
        ],
    },
    {
        reportId: "SAP002",
        fileName: "October_Orders.xlsx",
        reportDate: "2026-11-20",
        status: "ACCEPTED",
        uploadedAt: "2026-11-20T09:15:00Z",
        updatedAt: "2026-11-20T11:00:00Z",
        items: [
            { reportItemId: "ITEM006", agencyId: "1", agencyName: "Lanka Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789003", productName: "p1a2b3c4-e5f6-4789-8123-123456789003", quantity: 200, duePayment: 0 },
        ],
    },
    {
        reportId: "SAP003",
        fileName: "October_Orders_2026.xlsx",
        reportDate: "2026-10-15",
        status: "ACCEPTED",
        uploadedAt: "2026-10-15T08:30:00Z",
        updatedAt: "2026-10-15T11:00:00Z",
        items: [
            { reportItemId: "ITEM007", agencyId: "1", agencyName: "Lanka Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789001", productName: "p1a2b3c4-e5f6-4789-8123-123456789001", quantity: 400, duePayment: 0 },
            { reportItemId: "ITEM008", agencyId: "1", agencyName: "Lanka Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789002", productName: "p1a2b3c4-e5f6-4789-8123-123456789002", quantity: 150, duePayment: 0 },
            { reportItemId: "ITEM009", agencyId: "2", agencyName: "Kamal Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789003", productName: "p1a2b3c4-e5f6-4789-8123-123456789003", quantity: 250, duePayment: 0 },
            { reportItemId: "ITEM010", agencyId: "2", agencyName: "Kamal Distributors", productId: "p1a2b3c4-e5f6-4789-8123-123456789004", productName: "p1a2b3c4-e5f6-4789-8123-123456789004", quantity: 80, duePayment: 0 },
        ],
    },
];

// Compatibility export for any remaining code that reads report items separately
export const mockSapReportItems: SapReportItem[] = mockSapReports.flatMap((report) => report.items);
