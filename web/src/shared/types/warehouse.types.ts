export interface Warehouse {
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  address: string;
  contactNumber: string;
  latitude: number | null;
  longitude: number | null;
  isActive: boolean;
  createdAt: string;
}

/**
 * Exact response from GET /api/manufacturer/warehouses
 */
export interface WarehouseSummary {
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  address: string;
}