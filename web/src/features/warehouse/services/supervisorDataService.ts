import { useEffect, useState } from "react";
import { apiRequest } from "../../../shared/services/api";

type TripDto = {
  shipmentTripId: string; status: string; createdAt?: string | null; updatedAt?: string | null; expectedPickupAt?: string | null;
  dispatchAllocationId: string; allocationStatus: string; loadingBay?: string | null;
  agencyId: string; agencyName: string; vehicleRegistrationNumber?: string | null;
  vehicleType?: string | null; driverName?: string | null; driverLicenceNumber?: string | null; driverContactNumber?: string | null;
  agentName?: string | null;
  vehicleArrived?: boolean | null; parkingArea?: string | null; preparationChecks?: string[] | null; supervisorPickupChecks?: string[] | null;
  supervisorReviewedAt?: string | null; vehicleVerifiedAt?: string | null; supervisorReviewChecks?: string[] | null; notes?: string | null;
  items: { allocationItemId: string; productId: string; productName: string; allocatedQty: number; loadedQty?: number | null }[];
};
export type SupervisorDispatch = {
  shipmentTripId: string; dispatchAllocationId: string; displayId: string; agencyId: string; agencyName: string;
  scheduledAt: string; createdAt: string; updatedAt: string; status: string; loadingBay: string;
  totalUnits: number; notes?: string; preparation?: { arrived: boolean; parking: string; checks: string[] }; supervisorReviewedAt?: string | null; supervisorReviewChecks?: string[]; vehicleVerified?: boolean; items: { dispatchAllocationItemId: string; orderItemId: string; productName: string; allocatedQty: number; loadedQty: number | null }[];
  vehicle?: { regNo: string; vehicleType: string; capacityKg: number };
  driver?: { fullName: string; phone: string };
  trip: TripDto;
};
export async function getSupervisorDispatches(): Promise<SupervisorDispatch[]> {
  const trips = await apiRequest<TripDto[]>("/api/warehouse/shipment-trips");
  return trips.map(trip => ({
    shipmentTripId: trip.shipmentTripId, dispatchAllocationId: trip.dispatchAllocationId,
    displayId: `Dispatch ${trip.dispatchAllocationId.slice(0, 8).toUpperCase()}`,
    agencyId: trip.agencyId, agencyName: trip.agencyName,
    scheduledAt: trip.expectedPickupAt ?? "", createdAt: trip.createdAt ?? "", updatedAt: trip.updatedAt ?? "",
    status: trip.allocationStatus, loadingBay: trip.loadingBay ?? "",
    totalUnits: trip.items.reduce((sum, item) => sum + Number(item.allocatedQty || 0), 0),
    notes: trip.notes ?? undefined,
    preparation: trip.vehicleArrived != null || trip.parkingArea ? { arrived: Boolean(trip.vehicleArrived), parking: trip.parkingArea ?? "", checks: trip.supervisorPickupChecks ?? [] } : undefined,
    supervisorReviewedAt: trip.supervisorReviewedAt ?? null, supervisorReviewChecks: trip.supervisorReviewChecks ?? [], vehicleVerified: Boolean(trip.vehicleVerifiedAt),
    items: trip.items.map(item => ({ dispatchAllocationItemId: item.allocationItemId, orderItemId: item.productId, productName: item.productName, allocatedQty: item.allocatedQty, loadedQty: item.loadedQty ?? null })),
    vehicle: trip.vehicleRegistrationNumber ? { regNo: trip.vehicleRegistrationNumber, vehicleType: trip.vehicleType ?? "Unknown", capacityKg: 0 } : undefined,
    driver: trip.driverName ? { fullName: trip.driverName, phone: trip.driverContactNumber ?? "—" } : undefined,
    trip,
  }));
}
export function useSupervisorDispatches() {
  const [dispatches, setDispatches] = useState<SupervisorDispatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion(v => v + 1);
  useEffect(() => {
    let active = true; setLoading(true);
    getSupervisorDispatches().then(data => { if (active) { setDispatches(data); setError(""); } })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Unable to load assigned dispatches."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [version]);
  return { dispatches, loading, error, refresh };
}
export function getSupervisorSummary(dispatches: SupervisorDispatch[]) {
  return { assigned: dispatches.length,
    inProgress: dispatches.filter(item => ["PICKED_UP", "READY_FOR_PICKUP", "ACCEPTED", "SCHEDULED"].includes(item.status)).length,
    completed: dispatches.filter(item => ["DELIVERED", "Dispatched", "IN_TRANSIT"].includes(item.status)).length,
    issues: dispatches.filter(item => ["REJECTED", "CANCELLED"].includes(item.status)).length };
}
