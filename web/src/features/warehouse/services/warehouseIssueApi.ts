import { apiRequest } from "../../../shared/services/api";
export type WarehouseIssue = { discrepancyId: string; shipmentTripId: string; description: string; status: string; reportedAt: string };
export const getWarehouseIssues = (tripId: string) => apiRequest<WarehouseIssue[]>(`/api/warehouse/shipment-trips/${tripId}/issues`);
export const reportWarehouseIssue = (tripId: string, description: string) => apiRequest<WarehouseIssue>(`/api/warehouse/shipment-trips/${tripId}/issues`, { method: "POST", body: JSON.stringify({ description }) });
