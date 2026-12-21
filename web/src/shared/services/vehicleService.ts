import type { Id } from "../types/common";
import type {
  Vehicle,
  VehicleStatus,
  VehicleType,
} from "../types/vehicle.types";
import type { VehicleResponse } from "../../api/types";
import { apiRequest } from "./api";

const VEHICLES_ENDPOINT = "/api/agency/vehicles";

type BackendVehicleType = NonNullable<VehicleResponse["vehicleType"]>;
type BackendOperationalStatus = NonNullable<
  VehicleResponse["operationalStatus"]
>;

// The web app groups some backend vehicle types together.
const VEHICLE_TYPE: Record<BackendVehicleType, VehicleType> = {
  LORRY: "LORRY",
  TRUCK: "LORRY",
  VAN: "VAN",
  THREE_WHEELER: "THREE_WHEELER",
  MOTORBIKE: "BIKE",
};

// "On trip" is worked out from trips, so here it still counts as active.
const VEHICLE_STATUS: Record<BackendOperationalStatus, VehicleStatus> = {
  AVAILABLE: "ACTIVE",
  ON_TRIP: "ACTIVE",
  UNDER_MAINTENANCE: "MAINTENANCE",
  OUT_OF_SERVICE: "INACTIVE",
};

/** Maps a backend vehicle to the shape the agency screens use. */
function toVehicle(v: VehicleResponse): Vehicle {
  return {
    vehicleId: v.vehicleId ?? "",
    agencyId: v.agencyId ?? "",
    regNo: v.registrationNumber ?? "",
    vehicleType: v.vehicleType ? VEHICLE_TYPE[v.vehicleType] : "LORRY",
    capacityKg: v.maxLoadKg ?? 0,
    status:
      v.active === false || !v.operationalStatus
        ? "INACTIVE"
        : VEHICLE_STATUS[v.operationalStatus],
    createdAt: "",
    updatedAt: "",
  };
}

/** Vehicles of the signed-in manager's agency. */
export async function getAllVehicles(): Promise<Vehicle[]> {
  const vehicles = await apiRequest<VehicleResponse[]>(VEHICLES_ENDPOINT);
  return vehicles.map(toVehicle);
}

/** Active vehicles that are free right now (not on a trip or in maintenance). */
export async function getAvailableVehicles(): Promise<Vehicle[]> {
  const vehicles = await apiRequest<VehicleResponse[]>(VEHICLES_ENDPOINT);
  return vehicles
    .filter((v) => v.active !== false && v.operationalStatus === "AVAILABLE")
    .map(toVehicle);
}

export async function getVehicleById(id: Id): Promise<Vehicle | undefined> {
  const vehicles = await getAllVehicles();
  return vehicles.find((v) => v.vehicleId === id);
}
