import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getOrdersReadyForHandover,
  getWarehouses,
  sendOrdersToWarehouse,
} from "../services/handoverApiService";
import type { AgencyOrderResponse } from "../../../api/types";
import TruckLoader from "../../../shared/components/TruckLoader";
import {
  card,
  cardTitle,
  emptyBox,
  errorBox,
  errorText,
  input,
  label,
  pageSubtitle,
  pageTitle,
  pill,
  primaryBtn,
  successBox,
} from "../../../shared/components/ui/styles";

const ORDERS_KEY = ["manufacturer", "ordersReadyForHandover"];
const NO_REPORT = "no-report";

/** Orders grouped by SAP report: one handover can only hold orders from one report. */
function groupByReport(orders: AgencyOrderResponse[]) {
  const groups = new Map<string, AgencyOrderResponse[]>();
  orders.forEach((order) => {
    const key = order.reportId ?? NO_REPORT;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  });
  return [...groups.entries()];
}

const totalQty = (order: AgencyOrderResponse) =>
  (order.items ?? []).reduce((sum, i) => sum + (i.requestedQty ?? 0), 0);

function SendToWarehouse() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string[]>([]);
  const [warehouseId, setWarehouseId] = useState("");
  const [sentReference, setSentReference] = useState<string | null>(null);

  const orders = useQuery({
    queryKey: ORDERS_KEY,
    queryFn: getOrdersReadyForHandover,
  });
  const warehouses = useQuery({
    queryKey: ["manufacturer", "warehouses"],
    queryFn: getWarehouses,
  });

  const send = useMutation({
    mutationFn: (targetWarehouseId: string) =>
      sendOrdersToWarehouse({ warehouseId: targetWarehouseId, orderIds: selected }),
    onSuccess: (handover) => {
      setSentReference(handover.handoverReference ?? "the handover");
      setSelected([]);
      queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    },
  });

  const list = orders.data ?? [];
  const groups = groupByReport(list);
  // Orders from another report than the first selected one cannot be added.
  const selectedReport =
    list.find((o) => o.orderId === selected[0])?.reportId ?? null;

  const toggle = (orderId: string) => {
    setSentReference(null);
    setSelected((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId],
    );
  };

  // Until the user picks one, the first warehouse is used.
  const chosenWarehouse = warehouseId || warehouses.data?.[0]?.warehouseId || "";
  const canSend = selected.length > 0 && !!chosenWarehouse && !send.isPending;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className={pageTitle}>Send to warehouse</h1>
        <p className={pageSubtitle}>
          Choose confirmed agency orders and hand them over to a warehouse for
          dispatch.
        </p>
      </div>

      {sentReference && (
        <p role="status" className={successBox}>
          Sent as <strong>{sentReference}</strong>. The warehouse can now
          receive it.
        </p>
      )}
      {send.isError && (
        <p role="alert" className={errorBox}>
          {errorText(send.error, "Could not send the orders.")}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className={`${cardTitle} mb-1`}>Confirmed orders</h2>
          <p className="mb-4 text-xs text-ink-3">
            One handover holds orders from one SAP report.
          </p>

          {orders.isLoading && <TruckLoader size="sm" label="Loading orders…" />}
          {orders.isError && (
            <p className={errorBox}>
              {errorText(orders.error, "Could not load orders.")}
            </p>
          )}
          {!orders.isLoading && !orders.isError && list.length === 0 && (
            <p className={emptyBox}>No confirmed orders are waiting to be sent.</p>
          )}

          <div className="flex flex-col gap-4">
            {groups.map(([reportId, reportOrders]) => (
              <div key={reportId}>
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-3">
                  Report {reportOrders[0]?.reportFileName ?? reportId}
                </p>
                <div className="flex flex-col gap-2">
                  {reportOrders.map((order) => {
                    const id = order.orderId ?? "";
                    const checked = selected.includes(id);
                    const blocked =
                      !checked && !!selectedReport && order.reportId !== selectedReport;
                    return (
                      <label
                        key={id}
                        className={`flex items-start gap-3 rounded-2xl border p-3 ${
                          checked
                            ? "border-brand bg-brand-soft"
                            : "border-line hover:bg-subtle"
                        } ${blocked ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 accent-brand"
                          checked={checked}
                          disabled={blocked}
                          onChange={() => toggle(id)}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-ink">
                              {order.agencyName ?? "Agency"}
                            </p>
                            <span className={`${pill} bg-ok-bg text-ok`}>
                              {totalQty(order).toLocaleString("en-US")} units
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-ink-3">
                            {(order.items ?? [])
                              .map((i) => `${i.productName} × ${i.requestedQty}`)
                              .join(" • ")}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`${card} flex h-fit flex-col gap-4`}>
          <h2 className={cardTitle}>Handover</h2>

          <label className="flex flex-col gap-1.5">
            <span className={label}>Warehouse</span>
            <select
              className={input}
              value={chosenWarehouse}
              onChange={(e) => setWarehouseId(e.target.value)}
              disabled={warehouses.isLoading}
            >
              {warehouses.isLoading && <option>Loading warehouses…</option>}
              {(warehouses.data ?? []).map((w) => (
                <option key={w.warehouseId} value={w.warehouseId}>
                  {w.warehouseName} ({w.warehouseCode})
                </option>
              ))}
            </select>
            {warehouses.isError && (
              <span className="text-xs text-bad">
                {errorText(warehouses.error, "Could not load warehouses.")}
              </span>
            )}
          </label>

          <p className="text-sm text-ink-2">
            {selected.length === 0
              ? "Select at least one order."
              : `${selected.length} order${selected.length === 1 ? "" : "s"} selected.`}
          </p>

          <button
            type="button"
            className={primaryBtn}
            disabled={!canSend}
            onClick={() => send.mutate(chosenWarehouse)}
          >
            {send.isPending ? "Sending…" : "Send to warehouse"}
          </button>
        </section>
      </div>
    </div>
  );
}

export default SendToWarehouse;
