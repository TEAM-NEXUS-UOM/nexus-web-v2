export interface ManufacturerStock {
    inventoryId: string | null;
    productId: string;
    productCode: string;
    productName: string;
    unitOfMeasure: string | null;
    quantityOnHand: number;
    quantityReserved: number;
    quantityAvailable: number;
    minimumStockLevel: number;
    lowStock: boolean;
    updatedAt: string | null;
}

export interface ManufacturerStockSummary {
    totalProducts: number;
    totalQuantityOnHand: number;
    totalQuantityReserved: number;
    totalQuantityAvailable: number;
    lowStockProducts: number;
    outOfStockProducts: number;
}

export interface StockInRequest {
    productId: string;
    quantity: number;
    note?: string | null;
}

export interface StockAdjustmentRequest {
    productId: string;
    newQuantityOnHand: number;
    note?: string | null;
}

export interface UpdateMinimumStockRequest {
    minimumStockLevel: number;
}

export interface StockImportItemRequest {
    productId: string;
    quantity: number;
}

export interface StockImportRequest {
    items: StockImportItemRequest[];
    fileName?: string | null;
    note?: string | null;
}

export interface StockImportResponse {
    savedCount: number;
    totalQuantity: number;
}