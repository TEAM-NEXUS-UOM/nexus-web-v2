import { apiRequest } from "../../../shared/services/api";

import type {
  BackendAgencyOrder,
} from "../types/backendAgencyOrder.types";

/**
 * Get agency orders from the backend.
 * Pass CONFIRMED to get orders that can be sent to a warehouse.Backend:
 * GET /api/manufacturer/agency-orders?status=CONFIRMED
 */
export async function getBackendAgencyOrders(
  status?: string,
): Promise<BackendAgencyOrder[]> {
  const query = status
    ? `?status=${encodeURIComponent(status)}`
    : "";

  return apiRequest<BackendAgencyOrder[]>(
    `/api/manufacturer/agency-orders${query}`,
  );
}