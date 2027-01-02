import { apiRequest } from "../../../shared/services/api";

import type {
  WarehouseHandover,
  CreateWarehouseHandoverRequest,
} from "../../../shared/types/warehouseHandover.types";

// POST /api/warehouse-handovers
export async function createWarehouseHandover(
  request: CreateWarehouseHandoverRequest,
): Promise<WarehouseHandover> {
  return apiRequest<WarehouseHandover>(
    "/api/warehouse-handovers",
    {
      method: "POST",
      body: JSON.stringify(request),
    },
  );
}