import type { InventoryItem } from "../types/inventoryItem.types";

// All items are in Colombo Main Warehouse (see shared/mock/warehouse.ts).
export const mockInventory: InventoryItem[] = [
  {
    inventoryItemId: "b1000000-0000-4000-8000-000000000001",
    warehouseId: "a1000000-0000-4000-8000-000000000001",
    productId: "p1a2b3c4-e5f6-4789-8123-123456789001",
    quantityOnHand: 1200,
    reservedQuantity: 300,
    reorderLevel: 200,
    updatedAt: "2026-11-24T09:30:00Z",
  },
  {
    inventoryItemId: "b1000000-0000-4000-8000-000000000002",
    warehouseId: "a1000000-0000-4000-8000-000000000001",
    productId: "p1a2b3c4-e5f6-4789-8123-123456789002",
    quantityOnHand: 500,
    reservedQuantity: 350,
    reorderLevel: 200,
    updatedAt: "2026-11-24T10:15:00Z",
  },
  {
    inventoryItemId: "b1000000-0000-4000-8000-000000000003",
    warehouseId: "a1000000-0000-4000-8000-000000000001",
    productId: "p1a2b3c4-e5f6-4789-8123-123456789003",
    quantityOnHand: 800,
    reservedQuantity: 200,
    reorderLevel: 150,
    updatedAt: "2026-11-24T11:00:00Z",
  },
  {
    inventoryItemId: "b1000000-0000-4000-8000-000000000004",
    warehouseId: "a1000000-0000-4000-8000-000000000001",
    productId: "p1a2b3c4-e5f6-4789-8123-123456789004",
    quantityOnHand: 300,
    reservedQuantity: 250,
    reorderLevel: 100,
    updatedAt: "2026-11-24T11:45:00Z",
  },
];
