/**
 * Warehouse Supervisor data service.
 * UI pages use this service only; mock collections stay behind the Warehouse
 * service boundary so they can later be replaced with backend API calls.
 */
import {
  getWarehouseOrders as getOrders,
  getWarehouseUsers,
  getAvailableDrivers,
  getActiveVehicles,
  getWarehouseTrips,
  getWarehouseAllocationById,
  getWarehouseDriverById,
  getWarehouseVehicleById,
} from "./warehouseDataService";

export { getWarehouseUsers, getAvailableDrivers as getActiveDrivers, getActiveVehicles, getWarehouseTrips };

export function getWarehouseOrders() {
  return getOrders().map(order => {
    const allocation = getWarehouseAllocationById(order.allocationId);
    const trip = getWarehouseTrips().find(
      item => String(item.agencyId) === order.agencyId && item.scheduledAt.slice(0, 10) === order.pickup.slice(0, 10),
    );
    const vehicle = trip?.vehicleId ? getWarehouseVehicleById(String(trip.vehicleId)) : undefined;
    const driver = trip?.driverId ? getWarehouseDriverById(String(trip.driverId)) : undefined;

    return {
      ...order,
      dispatchAllocationId: order.allocationId,
      displayId: order.id,
      agencyName: order.agency,
      scheduledAt: order.pickup,
      createdAt: allocation?.createdAt ?? order.pickup,
      updatedAt: allocation?.updatedAt ?? order.pickup,
      notes: "",
      totalUnits: order.units,
      vehicle,
      driver,
      trip,
      items: order.items.map(item => ({
        ...item,
        loadedQty: order.loadedQuantities?.[item.dispatchAllocationItemId] ?? null,
      })),
    };
  });
}

export const getSupervisorDispatches = () => getWarehouseOrders();
export type SupervisorDispatch = ReturnType<typeof getSupervisorDispatches>[number];

export const getSupervisorSummary = () => {
  const dispatches = getSupervisorDispatches();
  return {
    assigned: dispatches.length,
    inProgress: dispatches.filter(item => ["PICKED_UP", "READY_FOR_PICKUP", "Ready for loading", "Loaded", "ACCEPTED", "Supervisor reviewed"].includes(item.status)).length,
    completed: dispatches.filter(item => ["DELIVERED", "Dispatched"].includes(item.status)).length,
    issues: dispatches.filter(item => ["REJECTED", "CANCELLED", "Quantity mismatch"].includes(item.status)).length,
  };
};

export const getSupervisorResources = () => ({
  users: getWarehouseUsers(),
  drivers: getAvailableDrivers(),
  vehicles: getActiveVehicles(),
  trips: getWarehouseTrips(),
});

export function dispatchItems(dispatchId: string) {
  return getSupervisorDispatches().find(item => item.dispatchAllocationId === dispatchId)?.items ?? [];
}
