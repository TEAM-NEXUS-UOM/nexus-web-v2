
import type {
  InventoryItem,
  CreateInventoryItemDTO,
  UpdateInventoryItemDTO,
} from "../types/inventoryItem.types";

import { mockInventory } from "../mock/inventoryItem";

// Shared in-memory inventory store
let inventory: InventoryItem[] = mockInventory.map((item) => ({
  ...item,
  isActive: item.isActive ?? true,
}));

// Validate non-negative whole numbers
function validateQuantity(value: number, field: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${field} must be a non-negative whole number.`);
  }
}

// Get active inventory
export async function getInventory(): Promise<InventoryItem[]> {
  return inventory.filter((item) => item.isActive !== false);
}

// Get all inventory records, including inactive ones
export async function getAllInventoryRecords(): Promise<InventoryItem[]> {
  return [...inventory];
}

export async function getInventoryByWarehouse(
  warehouseId: string
): Promise<InventoryItem[]> {
  return inventory.filter(
    (item) =>
      item.warehouseId === warehouseId &&
      item.isActive !== false
  );
}

export async function getInventoryByProduct(
  productId: string
): Promise<InventoryItem[]> {
  return inventory.filter(
    (item) =>
      item.productId === productId &&
      item.isActive !== false
  );
}

export async function getInventoryItemById(
  inventoryItemId: string
): Promise<InventoryItem | undefined> {
  return inventory.find(
    (item) =>
      item.inventoryItemId === inventoryItemId &&
      item.isActive !== false
  );
}

export async function getLowStockItems(): Promise<InventoryItem[]> {
  return inventory.filter(
    (item) =>
      item.isActive !== false &&
      item.quantityOnHand - item.reservedQuantity <= item.reorderLevel
  );
}

// Create inventory record
export async function createInventoryItem(
  data: CreateInventoryItemDTO
): Promise<InventoryItem> {
  validateQuantity(data.quantityOnHand, "Quantity");
  validateQuantity(data.reorderLevel, "Reorder level");

  const reservedQuantity = data.reservedQuantity ?? 0;
  validateQuantity(reservedQuantity, "Reserved quantity");

  if (reservedQuantity > data.quantityOnHand) {
    throw new Error("Reserved quantity cannot exceed stock quantity.");
  }

  const duplicate = inventory.find(
    (item) =>
      item.productId === data.productId &&
      item.warehouseId === data.warehouseId &&
      item.isActive !== false
  );

  if (duplicate) {
    throw new Error(
      "An inventory record already exists for this product and warehouse."
    );
  }

  const newItem: InventoryItem = {
    ...data,
    inventoryItemId: crypto.randomUUID(),
    reservedQuantity,
    updatedAt: new Date().toISOString(),
    isActive: true,
  };

  inventory = [...inventory, newItem];

  return newItem;
}

// Update inventory record
export async function updateInventoryItem(
  inventoryItemId: string,
  data: UpdateInventoryItemDTO
): Promise<InventoryItem> {
  const item = await getInventoryItemById(inventoryItemId);

  if (!item) {
    throw new Error("Inventory item not found.");
  }

  if (data.quantityOnHand !== undefined) {
    validateQuantity(data.quantityOnHand, "Quantity");

    if (data.quantityOnHand < item.reservedQuantity) {
      throw new Error(
        "Quantity cannot be lower than the reserved quantity."
      );
    }
  }

  if (data.reorderLevel !== undefined) {
    validateQuantity(data.reorderLevel, "Reorder level");
  }

  if (data.reservedQuantity !== undefined) {
    validateQuantity(data.reservedQuantity, "Reserved quantity");

    const newQuantity = data.quantityOnHand ?? item.quantityOnHand;

    if (data.reservedQuantity > newQuantity) {
      throw new Error("Reserved quantity cannot exceed stock quantity.");
    }
  }

  const updatedItem: InventoryItem = {
    ...item,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  inventory = inventory.map((stock) =>
    stock.inventoryItemId === inventoryItemId
      ? updatedItem
      : stock
  );

  return updatedItem;
}

// Receive new stock
export async function receiveStock(
  inventoryItemId: string,
  quantity: number
): Promise<InventoryItem> {
  validateQuantity(quantity, "Received quantity");

  if (quantity <= 0) {
    throw new Error("Received quantity must be greater than zero.");
  }

  const item = await getInventoryItemById(inventoryItemId);

  if (!item) {
    throw new Error("Inventory item not found.");
  }

  return updateInventoryItem(inventoryItemId, {
    quantityOnHand: item.quantityOnHand + quantity,
  });
}

// Adjust stock using a positive or negative quantity
export async function adjustStock(
  inventoryItemId: string,
  adjustment: number
): Promise<InventoryItem> {
  if (!Number.isInteger(adjustment) || adjustment === 0) {
    throw new Error("Adjustment must be a non-zero whole number.");
  }

  const item = await getInventoryItemById(inventoryItemId);

  if (!item) {
    throw new Error("Inventory item not found.");
  }

  const newQuantity = item.quantityOnHand + adjustment;

  if (newQuantity < item.reservedQuantity) {
    throw new Error(
      "Adjustment cannot reduce stock below reserved quantity."
    );
  }

  return updateInventoryItem(inventoryItemId, {
    quantityOnHand: newQuantity,
  });
}

// Soft-deactivate inventory record
export async function deactivateInventoryItem(
  inventoryItemId: string
): Promise<void> {
  const item = await getInventoryItemById(inventoryItemId);

  if (!item) {
    throw new Error("Inventory item not found.");
  }

  if (item.reservedQuantity > 0) {
    throw new Error(
      "Cannot deactivate inventory with reserved stock."
    );
  }

  inventory = inventory.map((stock) =>
    stock.inventoryItemId === inventoryItemId
      ? {
        ...stock,
        isActive: false,
        updatedAt: new Date().toISOString(),
      }
      : stock
  );
}

// Restore an inactive inventory record
export async function reactivateInventoryItem(
  inventoryItemId: string
): Promise<InventoryItem> {
  const item = inventory.find(
    (stock) => stock.inventoryItemId === inventoryItemId
  );

  if (!item) {
    throw new Error("Inventory item not found.");
  }

  const duplicate = inventory.find(
    (stock) =>
      stock.inventoryItemId !== inventoryItemId &&
      stock.productId === item.productId &&
      stock.warehouseId === item.warehouseId &&
      stock.isActive !== false
  );

  if (duplicate) {
    throw new Error(
      "An active inventory record already exists for this product and warehouse."
    );
  }

  const updatedItem: InventoryItem = {
    ...item,
    isActive: true,
    updatedAt: new Date().toISOString(),
  };

  inventory = inventory.map((stock) =>
    stock.inventoryItemId === inventoryItemId
      ? updatedItem
      : stock
  );

  return updatedItem;
}

// Update reserved quantities.
// Existing Order Stock Management functionality is preserved.
export async function updateReservedQuantities(
  quantitiesByProduct: Record<string, number>
): Promise<void> {
  const updatedInventory = inventory.map((item) => ({ ...item }));

  for (const [productId, quantity] of Object.entries(quantitiesByProduct)) {
    validateQuantity(quantity, "Reserved quantity");

    if (quantity === 0) continue;

    const matchingItems = updatedInventory.filter(
      (item) =>
        item.productId === productId &&
        item.isActive !== false
    );

    const availableTotal = matchingItems.reduce(
      (total, item) =>
        total + item.quantityOnHand - item.reservedQuantity,
      0
    );

    if (availableTotal < quantity) {
      throw new Error(
        `Insufficient available stock for product ${productId}.`
      );
    }

    let remaining = quantity;

    for (const item of matchingItems) {
      if (remaining <= 0) break;

      const available = item.quantityOnHand - item.reservedQuantity;
      const reserveHere = Math.min(available, remaining);

      item.reservedQuantity += reserveHere;
      item.updatedAt = new Date().toISOString();

      remaining -= reserveHere;
    }
  }

  inventory = updatedInventory;
}
