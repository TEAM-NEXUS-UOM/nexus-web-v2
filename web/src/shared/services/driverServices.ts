import { type Driver } from "../types/driver";
import type { Id } from "../types/common";
import type { DriverResponse } from "../../api/types";
import { apiRequest } from "./api";

const DRIVERS_ENDPOINT = "/api/agency/drivers";

/** Maps a backend driver to the shape the agency screens use. */
function toDriver(d: DriverResponse): Driver {
  return {
    driverId: d.driverId ?? "",
    agencyId: d.agencyId ?? "",
    fullName: d.fullName ?? "",
    nic: d.nic ?? "",
    licenseNo: d.licenceNumber ?? "",
    licenseExpiresAt: d.licenceExpiryDate ?? "",
    availability: d.active ? "AVAILABLE" : "OFF_DUTY",
    phone: d.contactNumber ?? "",
    email: null,
    line1: d.address ?? "",
    city: "",
    district: "",
    createdAt: "",
    updatedAt: "",
  };
}

/** Drivers of the signed-in manager's agency (the backend reads the agency from the token). */
export async function getAllDrivers(): Promise<Driver[]> {
  const drivers = await apiRequest<DriverResponse[]>(DRIVERS_ENDPOINT);
  return drivers.map(toDriver);
}

export async function getDriverById(id: Id): Promise<Driver | undefined> {
  const drivers = await getAllDrivers();
  return drivers.find((d) => d.driverId === id);
}
