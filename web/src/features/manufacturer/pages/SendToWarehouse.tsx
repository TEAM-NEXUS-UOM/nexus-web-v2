
import { useEffect, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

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
  input,
  label,
  pageSubtitle,
  pageTitle,
  pill,
  primaryBtn,
} from "../../../shared/components/ui/styles";

import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

const ORDERS_KEY = ["manufacturer", "ordersReadyForHandover"];
const WAREHOUSES_KEY = ["manufacturer", "warehouses"];
const NO_REPORT = "no-report";

/** Orders grouped by SAP report. */
function groupByReport(orders: AgencyOrderResponse[]) {
  const groups = new Map<string, AgencyOrderResponse[]>();

  orders.forEach((order) => {
    const key = order.reportId ?? NO_REPORT;

    groups.set(key, [
      ...(groups.get(key) ?? []),
      order,
    ]);
  });

  return [...groups.entries()];
}

const totalQty = (order: AgencyOrderResponse) =>
  (order.items ?? []).reduce(
    (sum, item) => sum + (item.requestedQty ?? 0),
    0,
  );

function SendToWarehouse() {
  const queryClient = useQueryClient();
  const { notify } = useManufacturerNotification();

  const [selectedReportId, setSelectedReportId] = useState<string | null>(
    null,
  );
  const [warehouseId, setWarehouseId] = useState("");

  const orders = useQuery({
    queryKey: ORDERS_KEY,
    queryFn: getOrdersReadyForHandover,
  });

  const warehouses = useQuery({
    queryKey: WAREHOUSES_KEY,
    queryFn: getWarehouses,
  });

  // Notify when orders fail to load.
  useEffect(() => {
    if (orders.isError) {
      notify({
        type: "error",
        message:
          orders.error instanceof Error
            ? orders.error.message
            : "Could not load confirmed orders.",
      });
    }
  }, [orders.isError, orders.error, notify]);

  // Notify when warehouses fail to load.
  useEffect(() => {
    if (warehouses.isError) {
      notify({
        type: "error",
        message:
          warehouses.error instanceof Error
            ? warehouses.error.message
            : "Could not load warehouses.",
      });
    }
  }, [warehouses.isError, warehouses.error, notify]);

  const list = orders.data ?? [];
  const groups = groupByReport(list);

  // Find every order belonging to the selected SAP report.
  const selectedOrders =
    selectedReportId === null
      ? []
      : (groups.find(([reportId]) => reportId === selectedReportId)?.[1] ?? []);

  const selectedOrderIds = selectedOrders
    .map((order) => order.orderId)
    .filter((id): id is string => Boolean(id));

  // Select or deselect an entire SAP report.
  const toggleReport = (reportId: string) => {
    setSelectedReportId((current) =>
      current === reportId ? null : reportId,
    );
  };

  const send = useMutation({
    mutationFn: (targetWarehouseId: string) =>
      sendOrdersToWarehouse({
        warehouseId: targetWarehouseId,
        orderIds: selectedOrderIds,
      }),

    onSuccess: (handover) => {
      notify({
        type: "success",
        message: `Orders sent successfully. Handover reference: ${handover.handoverReference ?? "the handover"
          }. The warehouse can now receive it.`,
      });

      setSelectedReportId(null);

      void queryClient.invalidateQueries({
        queryKey: ORDERS_KEY,
      });
    },

    onError: (error) => {
      notify({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not send the orders to the warehouse.",
      });
    },
  });

  // Until the user picks one, the first warehouse is used.
  const chosenWarehouse =
    warehouseId || warehouses.data?.[0]?.warehouseId || "";

  const canSend =
    selectedOrderIds.length > 0 &&
    !!chosenWarehouse &&
    !send.isPending &&
    !warehouses.isLoading;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      {/* Page heading */}
      <div>
        <h1 className={pageTitle}>
          Send to warehouse
        </h1>

        <p className={pageSubtitle}>
          Select one SAP report to hand over all its confirmed agency orders
          to a warehouse for dispatch.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Confirmed orders */}
        <section className={`${card} lg:col-span-2`}>
          <h2 className={`${cardTitle} mb-1`}>
            Confirmed orders
          </h2>

          <p className="mb-4 text-xs text-ink-3">
            Select a SAP report to include all its orders in one handover.
            Individual orders cannot be selected separately.
          </p>

          {orders.isLoading && (
            <TruckLoader
              size="sm"
              label="Loading orders…"
            />
          )}

          {orders.isError && (
            <p className={emptyBox}>
              Unable to load orders. Please refresh and try again.
            </p>
          )}

          {!orders.isLoading &&
            !orders.isError &&
            list.length === 0 && (
              <p className={emptyBox}>
                No confirmed orders are waiting to be sent.
              </p>
            )}

          {!orders.isLoading && !orders.isError && (
            <div className="flex flex-col gap-4">
              {groups.map(([reportId, reportOrders]) => {
                const isSelected = selectedReportId === reportId;
                const validOrderCount = reportOrders.filter(
                  (order) => Boolean(order.orderId),
                ).length;

                const reportLabel =
                  reportOrders[0]?.reportFileName ??
                  (reportId === NO_REPORT
                    ? "No SAP report linked"
                    : reportId);

                const hasValidReport = reportId !== NO_REPORT;

                return (
                  <div key={reportId}>
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-t-2xl border p-3 ${isSelected
                          ? "border-brand bg-brand-soft"
                          : "border-line hover:bg-subtle"
                        } ${!hasValidReport
                          ? "cursor-not-allowed opacity-60"
                          : ""
                        }`}
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-brand"
                        checked={isSelected}
                        disabled={!hasValidReport || send.isPending}
                        onChange={() => toggleReport(reportId)}
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink">
                          Report: {reportLabel}
                        </p>

                        <p className="mt-1 text-xs text-ink-3">
                          {validOrderCount} order
                          {validOrderCount === 1 ? "" : "s"} will be included
                          together.
                        </p>
                      </div>

                      {isSelected && (
                        <span className={`${pill} bg-ok-bg text-ok`}>
                          Selected
                        </span>
                      )}
                    </label>

                    <div
                      className={`flex flex-col gap-2 rounded-b-2xl border border-t-0 p-3 ${isSelected
                          ? "border-brand"
                          : "border-line"
                        }`}
                    >
                      {reportOrders.map((order, index) => {
                        const id = order.orderId ?? "";

                        return (
                          <div
                            key={id || `${reportId}-${index}`}
                            className={`flex items-start gap-3 rounded-xl border p-3 ${isSelected
                                ? "border-brand/40 bg-surface"
                                : "border-line bg-subtle"
                              }`}
                          >
                            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                              {isSelected && id ? (
                                <span className="text-sm font-bold text-brand-ink">
                                  ✓
                                </span>
                              ) : (
                                <span className="h-2 w-2 rounded-full bg-ink-3" />
                              )}
                            </div>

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
                                  .map(
                                    (item) =>
                                      `${item.productName} × ${item.requestedQty}`,
                                  )
                                  .join(" • ")}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Handover */}
        <section className={`${card} flex h-fit flex-col gap-4`}>
          <h2 className={cardTitle}>
            Handover
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className={label}>
              Warehouse
            </span>

            <select
              className={input}
              value={chosenWarehouse}
              onChange={(event) =>
                setWarehouseId(event.target.value)
              }
              disabled={warehouses.isLoading || warehouses.isError}
            >
              {warehouses.isLoading && (
                <option value="">
                  Loading warehouses…
                </option>
              )}

              {!warehouses.isLoading &&
                (warehouses.data ?? []).length === 0 && (
                  <option value="">
                    No warehouses available
                  </option>
                )}

              {(warehouses.data ?? []).map((warehouse) => (
                <option
                  key={warehouse.warehouseId}
                  value={warehouse.warehouseId}
                >
                  {warehouse.warehouseName} ({warehouse.warehouseCode})
                </option>
              ))}
            </select>
          </label>

          <p className="text-sm text-ink-2">
            {selectedReportId === null
              ? "Select one SAP report."
              : `${selectedOrderIds.length} of ${selectedOrders.length} orders selected from this report.`}
          </p>

          <button
            type="button"
            className={primaryBtn}
            disabled={!canSend}
            onClick={() => send.mutate(chosenWarehouse)}
          >
            {send.isPending
              ? "Sending…"
              : "Send to warehouse"}
          </button>
        </section>
      </div>
    </div>
  );
}

export default SendToWarehouse;
