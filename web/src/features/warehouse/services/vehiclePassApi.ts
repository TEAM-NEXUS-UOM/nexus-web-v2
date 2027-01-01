import { apiRequest } from "../../../shared/services/api";
export type VehiclePassStatus = "REQUESTED" | "ISSUED" | "USED" | "CANCELLED" | "REJECTED";
export interface VehiclePassRecord {
  passId: string; passNumber: string; shipmentTripId: string; dispatchAllocationId: string;
  agencyId: string; agencyName: string; vehicleId: string; vehicleRegistration: string;
  driverId: string; driverName: string; driverContact: string | null; agentId: string;
  validOn: string; status: VehiclePassStatus; issuedBy?: string | null; issuedAt?: string | null;
  verifiedBy?: string | null; verifiedAt?: string | null; qrToken?: string | null; qrImage: string | null; rejectionReason?: string | null;
}
const BASE = "/api/warehouse/vehicle-passes";
export const getVehiclePasses = () => apiRequest<VehiclePassRecord[]>(BASE);
export const issueVehiclePass = (passId: string) => apiRequest<VehiclePassRecord>(`${BASE}/${passId}/issue`, { method: "PATCH" });
export const rejectVehiclePass = (passId: string, reason: string) => apiRequest<VehiclePassRecord>(`${BASE}/${passId}/reject`, { method: "PATCH", body: JSON.stringify({ reason }) });
export const verifyVehiclePass = (shipmentTripId: string) => apiRequest<VehiclePassRecord>(`/api/warehouse/shipment-trips/${shipmentTripId}/vehicle-pass/verify`, { method: "PATCH" });
