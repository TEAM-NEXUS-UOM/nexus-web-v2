
import { apiRequest } from "./api";

import type { WarehouseSummary } from "../types/warehouse.types";

/**
 * GET /api/manufacturer/warehouses
 */
export async function getManufacturerWarehouses(): Promise<WarehouseSummary[]> {
  return apiRequest<WarehouseSummary[]>(
    "/api/manufacturer/warehouses",
    {
      method: "GET",
    },
  );
}
