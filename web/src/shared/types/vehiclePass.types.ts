export type VehiclePassStatus =
  | "ISSUED"
  | "USED"
  | "CANCELLED"
  | "EXPIRED";

export interface VehiclePass {
  passNumber: string;
  orderId: string;
  registration: string;
  driver: string;
  issuedAt: string;
  status: VehiclePassStatus;
}