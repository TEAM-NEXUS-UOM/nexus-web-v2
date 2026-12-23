import type { StockMovement } from "../types/stockMovement.types";
import { mockStockMovements } from "../mock/stockMovements";

export type CreateStockMovementDTO = Omit<
    StockMovement,
    "movementId" | "createdAt"
>;

let movements: StockMovement[] = [...mockStockMovements];

export async function getStockMovements(): Promise<StockMovement[]> {
    return [...movements];
}

export async function getRecentStockMovements(
    limit: number = 4
): Promise<StockMovement[]> {
    return [...movements]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, limit);
}

export async function createStockMovement(
    data: CreateStockMovementDTO
): Promise<StockMovement> {
    const movement: StockMovement = {
        ...data,
        movementId: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
    };

    movements = [movement, ...movements];

    return movement;
}