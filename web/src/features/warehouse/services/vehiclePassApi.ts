import { apiRequest } from "../../../shared/services/api";

export type VehiclePassStatus = "REQUESTED" | "ISSUED" | "USED" | "CANCELLED" | "REJECTED";
export interface VehiclePassRecord {
  passId: string;
  passNumber: string;
  shipmentTripId: string;
  dispatchAllocationId: string;
  agencyId: string;
  vehicleId: string;
  vehicleRegistration: string;
  driverId: string;
  driverName: string;
  driverContact: string;
  agentId: string;
  validOn: string;
  status: VehiclePassStatus;
  issuedBy?: string | null;
  issuedAt?: string | null;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  qrCodeDataUri?: string | null;
  rejectionReason?: string | null;
}

const BASE = "/api/warehouse/vehicle-passes";
export const getVehiclePasses = () => apiRequest<VehiclePassRecord[]>(BASE);
export const issueVehiclePass = (passId: string) =>
  apiRequest<VehiclePassRecord>(`${BASE}/${passId}/issue`, { method: "PATCH" });
export const rejectVehiclePass = (passId: string, reason: string) =>
  apiRequest<VehiclePassRecord>(`${BASE}/${passId}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
export const scanVehiclePass = (token: string) =>
  apiRequest<VehiclePassRecord>(`${BASE}/scan/${encodeURIComponent(token)}`);
export const verifyVehiclePass = (passId: string) =>
  apiRequest<VehiclePassRecord>(`${BASE}/${passId}/verify`, { method: "PATCH" });
export const cancelVehiclePass = (passId: string, reason: string) =>
  apiRequest<VehiclePassRecord>(`${BASE}/${passId}/cancel`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
