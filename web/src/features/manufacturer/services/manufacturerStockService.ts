import { apiRequest } from "../../../shared/services/api";

import type {
    ManufacturerStock,
    ManufacturerStockSummary,
    StockInRequest,
    StockAdjustmentRequest,
    UpdateMinimumStockRequest,
    StockImportRequest,
    StockImportResponse,
} from "../types/manufacturerStock.types";

const STOCK_ENDPOINT = "/api/manufacturer/stock";

export async function getManufacturerStock(): Promise<ManufacturerStock[]> {
    return apiRequest<ManufacturerStock[]>(STOCK_ENDPOINT);
}

export async function getManufacturerStockByProductId(
    productId: string
): Promise<ManufacturerStock> {
    return apiRequest<ManufacturerStock>(
        `${STOCK_ENDPOINT}/${encodeURIComponent(productId)}`
    );
}

export async function getManufacturerStockSummary(): Promise<ManufacturerStockSummary> {
    return apiRequest<ManufacturerStockSummary>(
        `${STOCK_ENDPOINT}/summary`
    );
}

export async function receiveManufacturerStock(
    request: StockInRequest
): Promise<ManufacturerStock> {
    return apiRequest<ManufacturerStock>(
        `${STOCK_ENDPOINT}/in`,
        {
            method: "POST",
            body: JSON.stringify(request),
        }
    );
}

export async function adjustManufacturerStock(
    request: StockAdjustmentRequest
): Promise<ManufacturerStock> {
    return apiRequest<ManufacturerStock>(
        `${STOCK_ENDPOINT}/adjustments`,
        {
            method: "POST",
            body: JSON.stringify(request),
        }
    );
}

export async function updateMinimumStockLevel(
    productId: string,
    request: UpdateMinimumStockRequest
): Promise<ManufacturerStock> {
    return apiRequest<ManufacturerStock>(
        `${STOCK_ENDPOINT}/${encodeURIComponent(productId)}/minimum-stock`,
        {
            method: "PATCH",
            body: JSON.stringify(request),
        }
    );
}

export async function importManufacturerStock(
    request: StockImportRequest
): Promise<StockImportResponse> {
    return apiRequest<StockImportResponse>(
        `${STOCK_ENDPOINT}/import`,
        {
            method: "POST",
            body: JSON.stringify(request),
        }
    );
}