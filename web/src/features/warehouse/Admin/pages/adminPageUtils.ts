import { useMemo, useState } from "react";
import { getWarehouseOrders } from "../../services/warehouseDataService";

export function useOrders() { const [version, setVersion] = useState(0); const refresh = () => setVersion(v => v + 1); const orders = useMemo(() => getWarehouseOrders(), [version]); return { orders, refresh }; }
export function dateLabel(value: string) { const d = new Date(value); return Number.isNaN(d.getTime()) ? value : new Intl.DateTimeFormat("en-GB", { day:"2-digit", month:"short", year:"numeric" }).format(d); }
export function safeError(error: unknown) { return error instanceof Error ? error.message : "Something went wrong. Please try again."; }
