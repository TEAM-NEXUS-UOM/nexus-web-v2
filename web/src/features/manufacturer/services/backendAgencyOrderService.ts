import { apiRequest } from "../../../shared/services/api";

import type {
    BackendAgencyOrder,
} from "../types/backendAgencyOrder.types";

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