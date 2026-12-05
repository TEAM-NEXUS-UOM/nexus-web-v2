import type { StockMovement } from "../types/stockMovement.types";
import { mockStockMovements } from "../mock/stockMovements";

export async function getStockMovements(): Promise<StockMovement[]> {
    return mockStockMovements;
}

export async function getRecentStockMovements(
    limit: number = 4
): Promise<StockMovement[]> {
    return [...mockStockMovements]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, limit);
}