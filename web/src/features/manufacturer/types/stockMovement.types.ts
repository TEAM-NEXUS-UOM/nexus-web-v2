
export type StockMovementType =
  | "STOCK_IN"
  | "STOCK_OUT"
  | "RESERVATION"
  | "RELEASE"
  | "ADJUSTMENT";


export interface StockMovement {
  movementId: string;
  productId: string;
  productCode: string;
  productName: string;
  movementType: string;
  quantity: number;
  referenceType: string | null;
  referenceId: string | null;
  performedBy: string;
  note: string | null;
  createdAt: string;
}

