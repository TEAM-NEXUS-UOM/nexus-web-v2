import { type AgencyStockSummary } from "../types/agencyStock.types";
import {
  type Product,
  type ProductUnitOfMeasure,
} from "../types/product.types";
import type { StockItemResponse } from "../../api/types";
import { apiRequest } from "./api";

const STOCK_ENDPOINT = "/api/agency/stock";

const UNITS: ProductUnitOfMeasure[] = [
  "UNIT",
  "PACK",
  "BOX",
  "CASE",
  "KG",
  "LITRE",
];
const DEFAULT_UNIT: ProductUnitOfMeasure = "UNIT";

const toUnit = (unit?: string): ProductUnitOfMeasure =>
  UNITS.find((u) => u === unit?.toUpperCase()) ?? DEFAULT_UNIT;

/** Product part of a stock row, in the shape the agency screens use. */
export function toProduct(s: StockItemResponse): Product {
  return {
    productId: s.productId ?? "",
    productCode: s.productCode ?? "",
    productName: s.productName ?? "",
    description: null,
    unitOfMeasure: toUnit(s.unitOfMeasure),
    unitWeightKg: s.unitWeightKg ?? null,
    isActive: true,
    createdAt: "",
    updatedAt: "",
  };
}

/** Maps a backend stock row: "allocated" is the quantity already reserved for trips. */
function toStockSummary(s: StockItemResponse): AgencyStockSummary {
  const onHandQty = s.quantityOnHand ?? 0;
  const allocatedQty = s.quantityReserved ?? 0;
  return {
    product: toProduct(s),
    onHandQty,
    allocatedQty,
    availableQty: s.availableQuantity ?? onHandQty - allocatedQty,
  };
}

/** Raw stock rows of the signed-in manager's agency. */
export async function getAgencyStock(
  inStockOnly = false,
): Promise<StockItemResponse[]> {
  return apiRequest<StockItemResponse[]>(
    `${STOCK_ENDPOINT}?inStockOnly=${inStockOnly}`,
  );
}

/** Stock of the signed-in manager's agency, with reserved and available quantities. */
export async function getAgencyStockSummary(): Promise<AgencyStockSummary[]> {
  const stock = await getAgencyStock();
  return stock.map(toStockSummary);
}
