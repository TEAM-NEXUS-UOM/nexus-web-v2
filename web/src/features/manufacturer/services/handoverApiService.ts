import { apiRequest } from "../../../shared/services/api";
import type {
  AgencyOrderResponse,
  CreateHandoverRequest,
  HandoverResponse,
  WarehouseSummaryResponse,
} from "../../../api/types";

const ORDERS_ENDPOINT = "/api/manufacturer/agency-orders";
const WAREHOUSES_ENDPOINT = "/api/manufacturer/warehouses";
const HANDOVERS_ENDPOINT = "/api/warehouse-handovers";
const READY_STATUS = "CONFIRMED";

/** Confirmed agency orders that are not in a handover yet. */
export async function getOrdersReadyForHandover(): Promise<AgencyOrderResponse[]> {
  return apiRequest<AgencyOrderResponse[]>(
    `${ORDERS_ENDPOINT}?status=${READY_STATUS}`,
  );
}

/** Active warehouses the orders can be sent to. */
export async function getWarehouses(): Promise<WarehouseSummaryResponse[]> {
  return apiRequest<WarehouseSummaryResponse[]>(WAREHOUSES_ENDPOINT);
}

/** Sends the chosen orders (all from one SAP report) to a warehouse. */
export async function sendOrdersToWarehouse(
  request: CreateHandoverRequest,
): Promise<HandoverResponse> {
  return apiRequest<HandoverResponse>(HANDOVERS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(request),
  });
}
