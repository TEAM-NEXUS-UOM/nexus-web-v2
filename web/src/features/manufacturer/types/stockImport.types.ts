
import type { ManufacturerStock } from "./manufacturerStock.types";

export interface StockImportRow {
    rowNumber: number;
    productCode: string;
    quantity: number;
    product?: ManufacturerStock;
    error?: string;
}

export interface StockImportResult {
    savedCount: number;
    totalQuantity: number;
}

export class StockImportError extends Error {
    savedCount: number;

    constructor(message: string, savedCount: number = 0) {
        super(message);
        this.name = "StockImportError";
        this.savedCount = savedCount;
    }
}
