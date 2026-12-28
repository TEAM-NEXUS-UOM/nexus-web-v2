/*
  Short names for backend types.
 
 Every type here comes from schema.d.ts, which is generated from the
 backend's OpenAPI spec. Do not write fields by hand here.
 After a backend change, run: npm run gen:types
 */
import type { components } from "./schema";

type Schemas = components["schemas"];

// Auth
export type LoginRequest = Schemas["LoginRequest"];
export type LoginResponse = Schemas["LoginResponse"];
export type MeResponse = Schemas["MeResponse"];

// Agency: dispatch allocations
export type AgencyAllocationResponse = Schemas["AgencyAllocationResponse"];
export type AllocationItemResponse = Schemas["AllocationItemResponse"];
export type ReviewAllocationRequest = Schemas["ReviewAllocationRequest"];
export type AllocationReviewResponse = Schemas["AllocationReviewResponse"];
export type AllocationStatus = NonNullable<AgencyAllocationResponse["status"]>;
export type ReviewOutcome = ReviewAllocationRequest["outcome"];

// Agency: fleet
export type DriverResponse = Schemas["DriverResponse"];
export type CreateDriverRequest = Schemas["CreateDriverRequest"];
export type UpdateDriverRequest = Schemas["UpdateDriverRequest"];
export type VehicleResponse = Schemas["VehicleResponse"];
export type CreateVehicleRequest = Schemas["CreateVehicleRequest"];
export type UpdateVehicleRequest = Schemas["UpdateVehicleRequest"];

// Agency: shipment trips (lorry from warehouse to agency)
export type CreateShipmentTripRequest = Schemas["CreateShipmentTripRequest"];
export type ShipmentTripResponse = Schemas["ShipmentTripResponse"];
export type ShipmentTripStatus = NonNullable<ShipmentTripResponse["status"]>;
export type MarkShipmentArrivedRequest = Schemas["MarkShipmentArrivedRequest"];
export type ReceivedItemRequest = Schemas["ReceivedItemRequest"];
export type ShipmentArrivalResponse = Schemas["ShipmentArrivalResponse"];
export type StockAddedResponse = Schemas["StockAddedResponse"];

// Agency: delivery trips (agency to outlets)
export type CreateTripRequest = Schemas["CreateTripRequest"];
export type CreateTripStopRequest = Schemas["CreateTripStopRequest"];
export type TripItemRequest = Schemas["TripItemRequest"];
export type TripResponse = Schemas["TripResponse"];
export type TripStopResponse = Schemas["TripStopResponse"];
export type TripItemResponse = Schemas["TripItemResponse"];

// Agency: lookups for planning delivery trips
export type AgentSummaryResponse = Schemas["AgentSummaryResponse"];
export type OutletSummaryResponse = Schemas["OutletSummaryResponse"];
export type StockItemResponse = Schemas["StockItemResponse"];

// Manufacturer: send confirmed orders to a warehouse
export type AgencyOrderResponse = Schemas["AgencyOrderResponse"];
export type AgencyOrderItemResponse = Schemas["AgencyOrderItemResponse"];
export type WarehouseSummaryResponse = Schemas["WarehouseSummaryResponse"];
export type CreateHandoverRequest = Schemas["CreateHandoverRequest"];
export type HandoverResponse = Schemas["HandoverResponse"];
export type HandoverItemResponse = Schemas["HandoverItemResponse"];

// Warehouse: receive a handover and confirm lorry pickups
export type ReceiveHandoverRequest = Schemas["ReceiveHandoverRequest"];
export type HandoverReceivedResponse = Schemas["HandoverReceivedResponse"];
export type WarehouseShipmentTripResponse = Schemas["WarehouseShipmentTripResponse"];
export type WarehouseShipmentTripItemResponse = Schemas["WarehouseShipmentTripItemResponse"];
export type PickupConfirmationResponse = Schemas["PickupConfirmationResponse"];
