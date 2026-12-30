/** Warehouse data access. All operational data is read from and written to the Spring Boot API. */
import { apiRequest } from "../../../shared/services/api";
import { getVehiclePasses as fetchVehiclePasses } from "./vehiclePassApi";

export type WarehouseOrderItem = {
  dispatchAllocationItemId: string;
  orderItemId: string;
  productName: string;
  allocatedQty: number;
  loadedQty: number | null;
};
export type WarehouseOrder = {
  id: string;
  rawOrderId: string;
  allocationId: string;
  agencyId: string;
  agency: string;
  lines: number;
  units: number;
  pickup: string;
  loadingBay: string;
  status: string;
  rawStatus: string;
  items: WarehouseOrderItem[];
  assignedSupervisorId?: string;
  deliveryFee?: number;
  correctionReason?: string;
  reviewStatus?: "TO_REVIEW" | "APPROVED" | "RETURNED";
  loadedQuantities?: Record<string, number>;
  preparation?: { arrived: boolean; parking: string; checks: string[] };
  vehicleVerified?: boolean; vehicleVerificationChecks?: string[]; dispatchReviewChecks?: string[]; supervisorReviewChecks?: string[]; notes?: string;
};
export type WarehouseSupervisor = { userId: string; fullName: string };
type AllocationDto = {
  dispatchAllocationId: string; orderId: string; agencyId: string; agencyName: string;
  pickupScheduledAt?: string | null; loadingBay?: string | null; status: string;
  deliveryFee?: number | null; assignedSupervisorId?: string | null; reviewStatus?: string | null;
  correctionReason?: string | null; vehicleArrived?: boolean | null; parkingArea?: string | null;
  preparationChecks?: string[] | null; supervisorPickupChecks?: string[] | null; vehicleVerifiedAt?: string | null; vehicleVerificationChecks?: string[] | null; dispatchReviewChecks?: string[] | null; supervisorReviewChecks?: string[] | null; notes?: string | null;
  items: { dispatchAllocationItemId: string; orderItemId: string; productName: string; allocatedQty: number; loadedQty?: number | null }[];
};
const ALLOCATIONS = "/api/warehouse/allocations";
const displayStatus = (status: string, reviewStatus?: string | null) => {
  if (reviewStatus === "TO_REVIEW") return "Pending review";
  if (reviewStatus === "RETURNED") return "Correction requested";
  if (reviewStatus === "APPROVED") return "Ready";
  return status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
};
const mapAllocation = (a: AllocationDto): WarehouseOrder => ({
  id: `Order #${a.orderId}`, rawOrderId: a.orderId, allocationId: a.dispatchAllocationId,
  agencyId: a.agencyId, agency: a.agencyName, lines: a.items.length,
  units: a.items.reduce((sum, item) => sum + Number(item.allocatedQty || 0), 0),
  pickup: a.pickupScheduledAt ?? "", loadingBay: a.loadingBay ?? "", status: displayStatus(a.status, a.reviewStatus), rawStatus: a.status,
  items: a.items.map(i => ({ ...i, loadedQty: i.loadedQty ?? null })),
  assignedSupervisorId: a.assignedSupervisorId ?? undefined, deliveryFee: a.deliveryFee ?? undefined,
  correctionReason: a.correctionReason ?? undefined,
  reviewStatus: a.reviewStatus === "TO_REVIEW" || a.reviewStatus === "APPROVED" || a.reviewStatus === "RETURNED" ? a.reviewStatus : undefined,
  loadedQuantities: Object.fromEntries(a.items.filter(i => i.loadedQty != null).map(i => [i.dispatchAllocationItemId, Number(i.loadedQty)])),
  preparation: a.vehicleArrived != null || a.parkingArea ? { arrived: Boolean(a.vehicleArrived), parking: a.parkingArea ?? "", checks: a.preparationChecks ?? [] } : undefined,
  vehicleVerified: Boolean(a.vehicleVerifiedAt), vehicleVerificationChecks: a.vehicleVerificationChecks ?? [], dispatchReviewChecks: a.dispatchReviewChecks ?? [], supervisorReviewChecks: a.supervisorReviewChecks ?? [], notes: a.notes ?? undefined,
});
export async function getWarehouseOrders(): Promise<WarehouseOrder[]> {
  const rows = await apiRequest<AllocationDto[]>(ALLOCATIONS);
  return rows.map(mapAllocation);
}
export type WarehouseLocationOptions = { loadingBays: string[]; parkingAreas: string[] };
export async function getWarehouseLocationOptions(): Promise<WarehouseLocationOptions> {
  const rows = await apiRequest<AllocationDto[]>(ALLOCATIONS);
  const uniqueValues = (values: Array<string | null | undefined>) =>
    [...new Set(values.map(value => value?.trim()).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b));
  return {
    loadingBays: uniqueValues(rows.map(row => row.loadingBay)),
    parkingAreas: uniqueValues(rows.map(row => row.parkingArea)),
  };
}
export async function getWarehouseOrderById(id: string): Promise<WarehouseOrder | undefined> {
  return (await getWarehouseOrders()).find(o => o.id === id || o.allocationId === id);
}
export type WarehouseTripLookup = { shipmentTripId: string; dispatchAllocationId: string; vehicleRegistrationNumber: string; driverName: string; driverContactNumber: string | null; };
export async function getWarehouseTrips(): Promise<WarehouseTripLookup[]> {
  return apiRequest<WarehouseTripLookup[]>("/api/warehouse/shipment-trips");
}
export async function getWarehouseUsers(): Promise<WarehouseSupervisor[]> {
  return apiRequest<WarehouseSupervisor[]>(`${ALLOCATIONS}/supervisors`);
}
export async function getWarehouseAgencies() {
  const orders = await getWarehouseOrders();
  return [...new Map(orders.map(o => [o.agencyId, { agencyId: o.agencyId, name: o.agency }])).values()];
}
export function getWarehouseSummary(orders: WarehouseOrder[]) {
  return { total: orders.length, pending: orders.filter(o => ["Pending", "PENDING"].includes(o.status)).length,
    rejected: orders.filter(o => ["Rejected", "REJECTED"].includes(o.status)).length,
    toReview: orders.filter(o => o.reviewStatus === "TO_REVIEW").length,
    scheduled: orders.filter(o => Boolean(o.pickup)).length,
    ready: orders.filter(o => o.status === "Ready").length };
}
export async function getVehiclePasses() { return fetchVehiclePasses(); }
async function allocationIdFor(id: string) { const order = await getWarehouseOrderById(id); return order?.allocationId ?? id; }
export async function markOrderForReview(id: string) {
  const allocationId = await allocationIdFor(id);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/review-queue`, { method: "PATCH" });
}
export async function requestOrderCorrection(id: string, reason: string) {
  const allocationId = await allocationIdFor(id);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/correction`, { method: "PATCH", body: JSON.stringify({ reason }) });
}
export async function approveOrder(id: string) {
  const allocationId = await allocationIdFor(id);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/approve`, { method: "PATCH" });
}
export async function savePickupSchedule(input: { orderId: string; date: string; time: string; supervisorId: string; fee: number; reason?: string; loadingBay: string }) {
  const order = await getWarehouseOrderById(input.orderId);
  if (!order) throw new Error("Selected allocation not found.");
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${order.allocationId}/schedule`, { method: "PATCH", body: JSON.stringify({ pickupScheduledAt: `${input.date}T${input.time}:00+05:30`, supervisorId: input.supervisorId, loadingBay: input.loadingBay, deliveryFee: input.fee, reason: input.reason ?? null }) });
}
export async function verifyVehicle(input: { orderId: string; registration: string; driverName: string; driverPhone: string; checks: string[] }) {
  const order = await getWarehouseOrderById(input.orderId);
  if (!order) throw new Error("Selected allocation not found.");
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${order.allocationId}/vehicle-verification`, { method: "PATCH", body: JSON.stringify({ registration: input.registration, driverName: input.driverName, driverPhone: input.driverPhone, checks: input.checks }) });
}
export async function saveWarehousePreparation(input: { orderId: string; arrived: boolean; parking: string; checks: string[] }) {
  const allocationId = await allocationIdFor(input.orderId);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/preparation`, { method: "PATCH", body: JSON.stringify({ vehicleArrived: input.arrived, parkingArea: input.parking, checks: input.checks }) });
}
export async function saveLoadedQuantities(orderId: string, quantities: Record<string, number>) {
  const allocationId = await allocationIdFor(orderId);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/loaded-quantities`, { method: "PATCH", body: JSON.stringify({ quantities }) });
}
export async function saveSupervisorReview(orderId: string, checks: string[]) {
  const allocationId = await allocationIdFor(orderId);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/supervisor-review`, { method: "PATCH", body: JSON.stringify({ checks }) });
}
export async function reviewDispatch(orderId: string, approved: boolean, reason = "", checks: string[] = []) {
  const allocationId = await allocationIdFor(orderId);
  return apiRequest<AllocationDto>(`${ALLOCATIONS}/${allocationId}/dispatch-review`, { method: "PATCH", body: JSON.stringify({ approved, reason, checks }) });
}
