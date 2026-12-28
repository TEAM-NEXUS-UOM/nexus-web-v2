import { apiRequest } from "../../../shared/services/api";
import type {
  PickupConfirmationResponse,
  WarehouseShipmentTripResponse,
} from "../../../api/types";

const TRIPS_ENDPOINT = "/api/warehouse/shipment-trips";

export type LorryStatus = NonNullable<WarehouseShipmentTripResponse["status"]>;

/** Lorries sent by agencies to this warehouse, filtered by status. */
export async function getLorries(
  status: LorryStatus,
): Promise<WarehouseShipmentTripResponse[]> {
  return apiRequest<WarehouseShipmentTripResponse[]>(
    `${TRIPS_ENDPOINT}?status=${status}`,
  );
}

/** Confirms the lorry was loaded and left. With no body, everything allocated counts as loaded. */
export async function confirmPickup(
  shipmentTripId: string,
): Promise<PickupConfirmationResponse> {
  return apiRequest<PickupConfirmationResponse>(
    `${TRIPS_ENDPOINT}/${shipmentTripId}/pickup`,
    { method: "POST" },
  );
}
