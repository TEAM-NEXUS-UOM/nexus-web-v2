import { mockAgencies } from "../../../shared/mock/agencies";
import { mockProducts } from "../../../shared/mock/products";
import { mockInventory } from "../../../shared/mock/inventoryItem";
import { mockDispatchAllocations } from "../../../shared/mock/dispatchAllocations";
import { mockDispatchAllocationItems } from "../../../shared/mock/dispatchAllocationsItems";
import { mockDrivers } from "../../../shared/mock/drivers";
import { mockVehicles } from "../../../shared/mock/vehicles";
import { mockTrips } from "../../../shared/mock/trips";
import { mockUsers } from "../../../shared/mock/mockUsers";
import { mockWarehouses } from "../../../shared/mock/warehouse";
import { mockRetailOrders, mockRetailOrderItems } from "../../../shared/mock/retailOrders";
import { mockRetailOutlets } from "../../../shared/mock/retailOutlets";
import { mockWarehouseHandovers, mockWarehouseHandoverItems } from "../../manufacturer/mock/warehouseHandovers";

export const warehouseAgencies = mockAgencies;
export const warehouseProducts = mockProducts;
export const warehouseInventoryRaw = mockInventory;
export const warehouseDrivers = mockDrivers;
export const warehouseVehicles = mockVehicles;
export const warehouseTrips = mockTrips;
export const warehouseUsers = mockUsers;
export const warehouseList = mockWarehouses;
export const warehouseRetailOrders = mockRetailOrders;
export const warehouseRetailOrderItems = mockRetailOrderItems;
export const warehouseRetailOutlets = mockRetailOutlets;
export const warehouseDispatchAllocations = mockDispatchAllocations;
export const warehouseDispatchItems = mockDispatchAllocationItems;

const agencyName = (agencyId: string) => mockAgencies.find(a => String(a.agencyId) === String(agencyId))?.name;
const allocationItems = (allocationId: string) => mockDispatchAllocationItems.filter(i => String(i.dispatchAllocationId) === String(allocationId));
const totalAllocated = (allocationId: string) => allocationItems(allocationId).reduce((sum, i) => sum + Number(i.allocatedQty || 0), 0);
const readableStatus = (status: string) => status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

// Dispatch allocations are the warehouse-level mock records; retail orders are a different downstream workflow.
// Only show allocations whose agency reference resolves to a real agency record.
// This avoids displaying the placeholder text "Agency" for missing agency data.
export const warehouseOrders = mockDispatchAllocations.flatMap(a => {
  const agency = agencyName(String(a.agencyId));
  if (!agency) return [];
  return [{
    id: `Order #${a.orderId}`,
    rawOrderId: String(a.orderId),
    allocationId: String(a.dispatchAllocationId),
    agencyId: String(a.agencyId),
    agency,
    lines: allocationItems(String(a.dispatchAllocationId)).length,
    units: totalAllocated(String(a.dispatchAllocationId)),
    pickup: a.scheduledAt,
    loadingBay: a.loadingBay,
    status: readableStatus(a.status),
    rawStatus: a.status,
    items: allocationItems(String(a.dispatchAllocationId)),
  }];
});

// Product and inventory mock files currently contain nonmatching product IDs. Pairing by
// array position is used only as a transparent demo fallback when both mock lists align.
export const warehouseStock = mockInventory.map((stock, index) => {
  const exact = mockProducts.find(p => p.productId === stock.productId);
  const product = exact ?? mockProducts[index];
  const available = Number(stock.quantityOnHand) - Number(stock.reservedQuantity);
  const status = stock.quantityOnHand <= 0 ? "Out of stock" : stock.quantityOnHand <= stock.reorderLevel ? "Low stock" : "In stock";
  return {
    id: stock.inventoryItemId,
    productId: stock.productId,
    sku: product?.productCode ?? `Inventory ${index + 1}`,
    product: product?.productName ?? "Product reference unavailable",
    qty: stock.quantityOnHand,
    allocated: stock.reservedQuantity,
    available,
    reorderLevel: stock.reorderLevel,
    status,
    updatedAt: stock.updatedAt,
    productReferenceMatched: Boolean(exact),
  };
});

export const warehouseReceivingRecords = mockWarehouseHandovers.map(h => ({
  id: h.handoverReference,
  // Show the actual manufacturer admin ID from the handover mock data (e.g. ADMIN001).
  source: h.handedOverBy,
  quantity: mockWarehouseHandoverItems.filter(i => i.handoverId === h.handoverId).reduce((sum, i) => sum + Number(i.quantity || 0), 0),
  date: h.receivedAt ?? h.sentAt,
  status: h.status === "RECEIVED" ? "Received" : "Awaiting receipt",
  handoverId: h.handoverId,
  itemCount: mockWarehouseHandoverItems.filter(i => i.handoverId === h.handoverId).length,
}));
export const warehousePickupRecords = mockDispatchAllocations.flatMap(a => {
  const agency = agencyName(String(a.agencyId));
  if (!agency) return [];
  return [{
    order: `Order #${a.orderId}`,
    agency,
    pickup: a.scheduledAt,
    bay: a.loadingBay,
    status: readableStatus(a.status),
  }];
});
export const warehouseSupervisor = mockUsers.find(u => u.role === "WAREHOUSE_SUPERVISOR");
export const warehouseManager = mockUsers.find(u => u.role === "WAREHOUSE_MANAGER");
export const warehouseToday = new Date().toISOString().slice(0, 10);
export const warehouseActiveVehicles = mockVehicles.filter(v => v.status === "ACTIVE");
export const warehouseActiveDrivers = mockDrivers.filter(d => d.availability === "AVAILABLE");
export const warehouseLowStock = warehouseStock.filter(s => s.qty <= s.reorderLevel);
export const warehouseOrderItemsForAllocation = (allocationId: string) => allocationItems(allocationId);
export const warehouseOrderProductNames = (allocationId: string) => allocationItems(allocationId).map(item => {
  // Allocation item orderItemId values are not linked to retail-order-item IDs in the current mock set.
  return `${item.allocatedQty} units`;
});
export const warehouseTripForAllocationDate = (date: string) => mockTrips.filter(t => t.scheduledAt.slice(0, 10) === date);
export const warehouseRetailOrdersByAgency = (agencyId: string) => mockRetailOrders.filter(o => String(o.agencyId) === String(agencyId));
export const warehouseRetailItemDetails = (orderId: string) => mockRetailOrderItems.filter(i => i.retailOrderId === orderId).map(i => ({
  ...i,
  product: mockProducts.find(p => p.productId === i.productId)?.productName ?? "Product reference unavailable",
}));
export const warehouseOutletForRetailOrder = (outletId: string) => mockRetailOutlets.find(o => o.outletId === outletId);
