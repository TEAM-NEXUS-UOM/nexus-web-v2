import { apiRequest } from "../../../shared/services/api";
import type {
  HandoverReceivedResponse,
  HandoverResponse,
  ReceiveHandoverRequest,
} from "../../../api/types";

const HANDOVERS_ENDPOINT = "/api/warehouse/handovers";

export type HandoverStatus = "SENT" | "RECEIVED" | "REJECTED";

/** Handovers for the signed-in user's warehouse. SENT = waiting to be received. */
export async function getWarehouseHandovers(
  status: HandoverStatus,
): Promise<HandoverResponse[]> {
  return apiRequest<HandoverResponse[]>(`${HANDOVERS_ENDPOINT}?status=${status}`);
}

/**
 * Receives a handover. The backend also creates the dispatch schedule and one
 * PENDING pickup allocation per agency order, which the agency then reviews.
 */
export async function receiveHandover(
  handoverId: string,
  request: ReceiveHandoverRequest,
): Promise<HandoverReceivedResponse> {
  return apiRequest<HandoverReceivedResponse>(
    `${HANDOVERS_ENDPOINT}/${handoverId}/receive`,
    { method: "PATCH", body: JSON.stringify(request) },
  );
}
