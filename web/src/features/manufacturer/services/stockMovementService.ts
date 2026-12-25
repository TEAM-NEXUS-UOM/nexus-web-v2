
import { apiRequest } from "../../../shared/services/api";
import type { StockMovement } from "../types/stockMovement.types";

const STOCK_ENDPOINT = "/api/manufacturer/stock";

export async function getStockMovements(): Promise<StockMovement[]> {
    return apiRequest<StockMovement[]>(
        `${STOCK_ENDPOINT}/movements`
    );
}

export async function getRecentStockMovements(
    limit: number = 4
): Promise<StockMovement[]> {
    const movements = await getStockMovements();

    return [...movements]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, limit);
}

export async function getStockMovementsByProductId(
    productId: string
): Promise<StockMovement[]> {
    return apiRequest<StockMovement[]>(
        `${STOCK_ENDPOINT}/${encodeURIComponent(productId)}/movements`
    );
}
