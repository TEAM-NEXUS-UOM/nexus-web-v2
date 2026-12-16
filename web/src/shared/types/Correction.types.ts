export type CorrectionStatus =
  | "REQUESTED"
  | "RESUBMITTED"
  | "APPROVED"
  | "REJECTED";

export interface CorrectionRequest {
  id: string;
  orderId: string;
  reason: string;
  status: CorrectionStatus;
  requestedAt: string;
}