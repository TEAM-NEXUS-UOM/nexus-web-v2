/**
 * Warehouse data boundary.
 * Pages must call these functions instead of importing mock collections.
 * Replace the mock-backed implementation with Spring Boot API calls later.
 */
import { mockAgencies } from "../../../shared/mock/agencies";
// The shared product and inventory services are async; this mock-backed file reads the mock data directly.
import { mockProducts } from "../../../shared/mock/products";
import { mockInventory } from "../../../shared/mock/inventoryItem";
import { mockDispatchAllocations } from "../../../shared/mock/dispatchAllocations";
import { mockDispatchAllocationItems } from "../../../shared/mock/dispatchAllocationsItems";
import { mockDrivers } from "../../../shared/mock/drivers";
import { mockVehicles } from "../../../shared/mock/vehicles";
import { mockTrips } from "../../../shared/mock/trips";
import { mockUsers } from "../../../shared/mock/mockUsers";

type AllocationItem = (typeof mockDispatchAllocationItems)[number];
export type WarehouseOrder = {
  id: string; rawOrderId: string; allocationId: string; agencyId: string; agency: string;
  lines: number; units: number; pickup: string; loadingBay: string; status: string;
  rawStatus: string; items: AllocationItem[]; assignedSupervisorId?: string;
  deliveryFee?: number; vehicleRegistration?: string; driverName?: string; driverPhone?: string; passNumber?: string;
  correctionReason?: string; reviewStatus?: "TO_REVIEW" | "APPROVED" | "RETURNED";
  loadedQuantities?: Record<string, number>; preparation?: { arrived: boolean; parking: string; checks: string[] };
};

const agencyName = (id: string) => mockAgencies.find(a => String(a.agencyId) === String(id))?.name ?? `Agency #${id}`;
const readableStatus = (status: string) => status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
const itemsFor = (allocationId: string) => mockDispatchAllocationItems.filter(i => String(i.dispatchAllocationId) === String(allocationId));
const initialOrders: WarehouseOrder[] = mockDispatchAllocations.map(a => {
  const items = itemsFor(String(a.dispatchAllocationId));
  return {
    id: `Order #${a.orderId}`,
    rawOrderId: String(a.orderId), allocationId: String(a.dispatchAllocationId), agencyId: String(a.agencyId),
    agency: agencyName(String(a.agencyId)), lines: items.length,
    units: items.reduce((sum, item) => sum + Number(item.allocatedQty || 0), 0),
    pickup: a.scheduledAt, loadingBay: a.loadingBay, status: readableStatus(a.status), rawStatus: a.status,
    items,
  };
});

// Mutable in-memory mock repository keeps Admin and Supervisor actions in sync while the app is open.
let orders: WarehouseOrder[] = initialOrders.map(o => ({ ...o }));
let vehiclePasses: { passNumber: string; orderId: string; registration: string; driver: string; issuedAt: string; status: string }[] = [];
let activity: { id: string; orderId: string; message: string; at: string }[] = [];

function record(orderId: string, message: string) {
  activity = [{ id: `${Date.now()}-${Math.random()}`, orderId, message, at: new Date().toISOString() }, ...activity];
}
function updateOrder(id: string, changes: Partial<WarehouseOrder>, action: string) {
  const index = orders.findIndex(o => o.id === id || o.allocationId === id);
  if (index < 0) throw new Error("The selected order could not be found.");
  orders[index] = { ...orders[index], ...changes };
  record(orders[index].id, action);
  return orders[index];
}

export const getWarehouseOrders = () => orders.map(o => ({ ...o, items: [...o.items] }));
export const getWarehouseOrderById = (id: string) => orders.find(o => o.id === id || o.allocationId === id);
export const getWarehouseAgencies = () => mockAgencies;
export const getWarehouseAllocationById = (id: string) => mockDispatchAllocations.find(a => String(a.dispatchAllocationId) === String(id));
export const getWarehouseUsers = () => mockUsers.filter(u => u.role === "WAREHOUSE_SUPERVISOR");
export const getAvailableDrivers = () => mockDrivers.filter(d => d.availability === "AVAILABLE");
export const getWarehouseDriverById = (id: string) => mockDrivers.find(d => String(d.driverId) === String(id));
export const getActiveVehicles = () => mockVehicles.filter(v => v.status === "ACTIVE");
export const getWarehouseVehicleById = (id: string) => mockVehicles.find(v => String(v.vehicleId) === String(id));
export const getWarehouseStock = () => {
  const products = mockProducts;
  return mockInventory.map((stock, index) => {
  const exact = products.find(p => p.productId === stock.productId);
  const product = exact;
  return { id: stock.inventoryItemId, productId: stock.productId, sku: product?.productCode ?? `Inventory ${index + 1}`,
    product: product?.productName ?? "Product reference unavailable", qty: Number(stock.quantityOnHand),
    reserved: Number(stock.reservedQuantity), available: Number(stock.quantityOnHand) - Number(stock.reservedQuantity),
    reorderLevel: Number(stock.reorderLevel), updatedAt: stock.updatedAt, matched: Boolean(exact) };
  });
};
export const getVehiclePasses = () => vehiclePasses.map(p => ({ ...p }));
export const getWarehouseActivity = () => activity.map(a => ({ ...a }));
export const getWarehouseTrips = () => mockTrips;
export const getWarehouseInventoryCount = () => mockInventory.length;
export const getWarehouseDispatchItems = (allocationId: string) => itemsFor(allocationId);
export const getWarehouseSummary = () => ({
  total: orders.length,
  pending: orders.filter(o => o.status === "Pending").length,
  rejected: orders.filter(o => o.status === "Rejected").length,
  toReview: orders.filter(o => o.reviewStatus === "TO_REVIEW").length,
  scheduled: orders.filter(o => ["Scheduled", "Rescheduled"].includes(o.status)).length,
  passes: vehiclePasses.length,
  ready: orders.filter(o => o.status === "Ready").length,
});

export async function markOrderForReview(id: string) {
  try { return updateOrder(id, { reviewStatus: "TO_REVIEW", status: "Pending review" }, "Order moved to review queue"); }
  catch (error) { console.error("markOrderForReview failed", error); throw error; }
}
export async function requestOrderCorrection(id: string, reason: string) {
  try { if (!reason.trim()) throw new Error("Enter a correction reason."); return updateOrder(id, { reviewStatus: "RETURNED", correctionReason: reason.trim(), status: "Correction requested" }, "Correction requested: " + reason.trim()); }
  catch (error) { console.error("requestOrderCorrection failed", error); throw error; }
}
export async function approveOrder(id: string) {
  try { return updateOrder(id, { reviewStatus: "APPROVED", status: "Ready", rawStatus: "ACCEPTED" }, "Order request approved and marked ready"); }
  catch (error) { console.error("approveOrder failed", error); throw error; }
}
export async function savePickupSchedule(input: { orderId: string; date: string; time: string; supervisorId: string; fee: number; reason?: string }) {
  try {
    if (!input.orderId || !input.date || !input.time || !input.supervisorId || !Number.isFinite(input.fee) || input.fee < 0) throw new Error("Complete all required scheduling fields with a valid delivery fee.");
    const supervisor = getWarehouseUsers().find(u => u.userId === input.supervisorId);
    if (!supervisor) throw new Error("Select a valid warehouse supervisor.");
    const order = getWarehouseOrderById(input.orderId); if (!order) throw new Error("Selected order not found.");
    return updateOrder(order.id, { pickup: `${input.date}T${input.time}`, assignedSupervisorId: input.supervisorId, deliveryFee: input.fee, rawStatus: "ACCEPTED",
      status: input.reason ? "Rescheduled" : "Scheduled" }, input.reason ? `Pickup rescheduled: ${input.reason}` : "Pickup scheduled and supervisor assigned");
  } catch (error) { console.error("savePickupSchedule failed", error); throw error; }
}
export async function verifyVehicle(input: { orderId: string; registration: string; driverName: string; driverPhone: string }) {
  try {
    if (!input.registration.trim() || !input.driverName.trim() || !input.driverPhone.trim()) throw new Error("Enter the vehicle registration and driver details.");
    const order = getWarehouseOrderById(input.orderId); if (!order) throw new Error("Selected order not found.");
    return updateOrder(order.id, { vehicleRegistration: input.registration.trim().toUpperCase(), driverName: input.driverName.trim(), driverPhone: input.driverPhone.trim() }, "Vehicle and driver details verified");
  } catch (error) { console.error("verifyVehicle failed", error); throw error; }
}
export async function issueVehiclePass(orderId: string) {
  try {
    const order = getWarehouseOrderById(orderId); if (!order) throw new Error("Selected order not found.");
    if (!order.vehicleRegistration || !order.driverName) throw new Error("Verify the vehicle and driver before issuing a pass.");
    const passNumber = `VP-${new Date().getFullYear()}-${String(vehiclePasses.length + 1).padStart(4, "0")}`;
    vehiclePasses = [{ passNumber, orderId: order.id, registration: order.vehicleRegistration, driver: order.driverName, issuedAt: new Date().toISOString(), status: "Issued" }, ...vehiclePasses];
    updateOrder(order.id, { passNumber }, `Vehicle pass ${passNumber} issued`); return passNumber;
  } catch (error) { console.error("issueVehiclePass failed", error); throw error; }
}
export async function saveWarehousePreparation(input: { orderId: string; arrived: boolean; parking: string; checks: string[] }) {
  try { if (!input.parking.trim() || input.checks.length < 3) throw new Error("Select a parking area and complete all preparation checks.");
    return updateOrder(input.orderId, { preparation: { arrived: input.arrived, parking: input.parking.trim(), checks: input.checks }, status: "Ready for loading" }, "Warehouse preparation saved");
  } catch (error) { console.error("saveWarehousePreparation failed", error); throw error; }
}
export async function saveLoadedQuantities(orderId: string, quantities: Record<string, number>) {
  try { if (Object.values(quantities).some(q => !Number.isFinite(q) || q < 0)) throw new Error("Loaded quantities must be zero or greater.");
    const order = getWarehouseOrderById(orderId); if (!order) throw new Error("Selected order not found.");
    const mismatch = order.items.some(item => Number(quantities[item.dispatchAllocationItemId] ?? item.allocatedQty) !== Number(item.allocatedQty));
    return updateOrder(orderId, { loadedQuantities: quantities, status: mismatch ? "Quantity mismatch" : "Loaded" }, mismatch ? "Loaded quantities submitted with a mismatch" : "Loading quantities confirmed");
  } catch (error) { console.error("saveLoadedQuantities failed", error); throw error; }
}

export async function saveSupervisorReview(orderId: string) {
  try { return updateOrder(orderId, { status: "Supervisor reviewed" }, "Supervisor completed dispatch review checklist"); }
  catch (error) { console.error("saveSupervisorReview failed", error); throw error; }
}

export async function reviewDispatch(orderId: string, approved: boolean, reason = "") {
  try { if (!approved && !reason.trim()) throw new Error("Enter a reason before returning this dispatch.");
    return updateOrder(orderId, { status: approved ? "Dispatched" : "Review returned", reviewStatus: approved ? "APPROVED" : "RETURNED", correctionReason: approved ? undefined : reason.trim() }, approved ? "Dispatch approved" : "Dispatch returned: " + reason.trim());
  } catch (error) { console.error("reviewDispatch failed", error); throw error; }
}
