
import type { InventoryItem } from "../types/inventory.types";
import { mockInventory } from "../mock/inventory";

// Temporary in-memory data store.
let inventory: InventoryItem[] = [...mockInventory];

export async function getInventory(): Promise<InventoryItem[]> {
    return inventory;
}

export async function updateReservedQuantities(
    quantitiesByProduct: Record<string, number>
): Promise<void> {
    inventory = inventory.map((stock) => {
        const addedQuantity = quantitiesByProduct[stock.productId] ?? 0;

        return addedQuantity > 0
            ? {
                ...stock,
                quantityReserved: stock.quantityReserved + addedQuantity,
                updatedAt: new Date().toISOString(),
            }
            : stock;
    });
}
