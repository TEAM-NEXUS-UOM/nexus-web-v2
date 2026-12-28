import type { InventoryItem } from "../types/inventoryItem.types";
import { mockInventory } from "../mock/inventoryItem";

// Temporary in-memory data store.
// Later, only this service needs to connect to the backend API.
let inventory: InventoryItem[] = [...mockInventory];

export async function getInventory(): Promise<InventoryItem[]> {
  return inventory;
}

export async function getInventoryByWarehouse(
  warehouseId: string
): Promise<InventoryItem[]> {
  return inventory.filter((item) => item.warehouseId === warehouseId);
}

export async function getInventoryByProduct(
  productId: string
): Promise<InventoryItem[]> {
  return inventory.filter((item) => item.productId === productId);
}

export async function getInventoryItemById(
  inventoryItemId: string
): Promise<InventoryItem | undefined> {
  return inventory.find((item) => item.inventoryItemId === inventoryItemId);
}

export async function getLowStockItems(): Promise<InventoryItem[]> {
  return inventory.filter(
    (item) => item.quantityOnHand - item.reservedQuantity <= item.reorderLevel
  );
}

export async function updateReservedQuantities(
  quantitiesByProduct: Record<string, number>
): Promise<void> {
  inventory = inventory.map((stock) => {
    const addedQuantity = quantitiesByProduct[stock.productId] ?? 0;

    return addedQuantity > 0
      ? {
          ...stock,
          reservedQuantity: stock.reservedQuantity + addedQuantity,
          updatedAt: new Date().toISOString(),
        }
      : stock;
  });
}
