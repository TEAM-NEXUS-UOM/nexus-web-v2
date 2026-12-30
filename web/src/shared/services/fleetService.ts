import type {
  DriverResponse,
  UpdateDriverRequest,
  UpdateVehicleRequest,
  VehicleResponse,
} from "../../api/types"
import { apiRequest } from "./api"

const VEHICLES_ENDPOINT = "/api/agency/vehicles";
const DRIVERS_ENDPOINT = "/api/agency/drivers";

export const getFleetVehicles = () =>
  apiRequest<VehicleResponse[]>(VEHICLES_ENDPOINT);

export const getFleetDrivers = () =>
  apiRequest<DriverResponse[]>(DRIVERS_ENDPOINT);

/** Changes only the fields that are sent. */
export const updateVehicle = (id: string, changes: UpdateVehicleRequest) =>
  apiRequest<VehicleResponse>(`${VEHICLES_ENDPOINT}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });

/** Changes only the fields that are sent. */
export const updateDriver = (id: string, changes: UpdateDriverRequest) =>
  apiRequest<DriverResponse>(`${DRIVERS_ENDPOINT}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
