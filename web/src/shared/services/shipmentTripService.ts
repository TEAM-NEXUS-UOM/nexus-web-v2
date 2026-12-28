import type { Id } from "../types/common";
import type {
  CreateShipmentTripRequest,
  MarkShipmentArrivedRequest,
  ShipmentArrivalResponse,
  ShipmentTripResponse,
} from "../../api/types";
import { apiRequest } from "./api";

const SHIPMENT_TRIPS_ENDPOINT = "/api/shipment-trips";

/** Lorries this agency has sent to collect stock from the warehouse. */
export async function getShipmentTrips(): Promise<ShipmentTripResponse[]> {
  return apiRequest<ShipmentTripResponse[]>(SHIPMENT_TRIPS_ENDPOINT);
}

/** Sends a lorry and driver to collect an accepted allocation. */
export async function createShipmentTrip(
  request: CreateShipmentTripRequest,
): Promise<ShipmentTripResponse> {
  return apiRequest<ShipmentTripResponse>(SHIPMENT_TRIPS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(request),
  });
}

/**
 * Marks the lorry as arrived at the agency, which adds the stock.
 * Without items, everything loaded at the warehouse counts as received.
 */
export async function markShipmentArrived(
  shipmentTripId: Id,
  request: MarkShipmentArrivedRequest = {},
): Promise<ShipmentArrivalResponse> {
  return apiRequest<ShipmentArrivalResponse>(
    `${SHIPMENT_TRIPS_ENDPOINT}/${shipmentTripId}/arrived`,
    { method: "PATCH", body: JSON.stringify(request) },
  );
}
