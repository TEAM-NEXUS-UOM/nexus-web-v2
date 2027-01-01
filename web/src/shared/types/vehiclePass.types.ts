export type VehiclePassStatus = "REQUESTED" | "ISSUED" | "USED" | "CANCELLED" | "REJECTED";

export interface VehiclePass {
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
