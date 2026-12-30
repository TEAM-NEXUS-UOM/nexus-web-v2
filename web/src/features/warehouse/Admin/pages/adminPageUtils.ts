import { useCallback, useEffect, useMemo, useState } from "react";
import { getWarehouseOrders, getWarehouseUsers, type WarehouseOrder, type WarehouseSupervisor } from "../../services/warehouseDataService";

export function useOrders() {
  const [orders, setOrders] = useState<WarehouseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion(v => v + 1), []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    getWarehouseOrders().then(rows => { if (active) { setOrders(rows); setError(""); } })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Unable to load warehouse allocations."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [version]);
  const stableOrders = useMemo(() => orders, [orders]);
  return { orders: stableOrders, refresh, loading, error };
}
export function dateLabel(value: string) { const d = new Date(value); return !value || Number.isNaN(d.getTime()) ? "Not scheduled" : new Intl.DateTimeFormat("en-GB", { day:"2-digit", month:"short", year:"numeric" }).format(d); }
export function safeError(error: unknown) { return error instanceof Error ? error.message : "Something went wrong. Please try again."; }

export function useSupervisors() {
  const [supervisors, setSupervisors] = useState<WarehouseSupervisor[]>([]);
  useEffect(() => {
    let active = true;
    getWarehouseUsers()
      .then(rows => { if (active) setSupervisors(rows); })
      .catch(() => { if (active) setSupervisors([]); });
    return () => { active = false; };
  }, []);
  return supervisors;
}
