import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDispatchAllocations,
  reviewDispatchAllocation,
} from "../../../shared/services/dispatchAllocationService";
import {
  createShipmentTrip,
  getShipmentTrips,
  markShipmentArrived,
} from "../../../shared/services/shipmentTripService";
import type {
  AgencyAllocationResponse,
  AllocationStatus,
  CreateShipmentTripRequest,
  ReviewOutcome,
  ShipmentTripStatus,
} from "../../../api/types";
import SendLorryForm from "../components/dispatch/SendLorryForm";
import TruckLoader from "../../../shared/components/TruckLoader";
import {
  dispatchCode,
  formatDate,
  formatDateTime,
  formatUnits,
  plural,
} from "../utils/format";

import RejectForm from "../components/dispatch/RejectForm";

const ALLOCATIONS_QUERY_KEY = ["agencyAllocations"];
const SHIPMENT_TRIPS_QUERY_KEY = ["shipmentTrips"];

// Queries that change when a lorry is sent or arrives.
const AFTER_SHIPMENT_CHANGE = [
  ALLOCATIONS_QUERY_KEY,
  SHIPMENT_TRIPS_QUERY_KEY,
  ["availableVehicles"],
  ["agencyStock"],
  ["agencyDashboard"],
];

// Allocations the backend lets the agency send a lorry for.
const SENDABLE_STATUSES: AllocationStatus[] = ["ACCEPTED", "READY_FOR_PICKUP"];

const lorryLabel: Record<ShipmentTripStatus, string> = {
  SCHEDULED: "Lorry scheduled",
  AT_WAREHOUSE: "Lorry at warehouse",
  LOADED: "Lorry loaded",
  IN_TRANSIT: "Lorry on the way",
  ARRIVED: "Lorry arrived",
  CANCELLED: "Lorry cancelled",
};

const errorText = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const primaryBtn =
  "cursor-pointer rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60";
const secondaryBtn =
  "cursor-pointer rounded-full border border-line-strong px-3 py-1 text-xs font-semibold text-ink-2 hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-60";

// Label and chip colour for each backend allocation status.
const statusView: Record<AllocationStatus, { label: string; chip: string }> = {
  PENDING: { label: "Pending review", chip: "bg-warn-bg text-warn" },
  ACCEPTED: { label: "Accepted", chip: "bg-info-bg text-info" },
  REJECTED: { label: "Rejected", chip: "bg-bad-bg text-bad" },
  READY_FOR_PICKUP: { label: "Ready for pickup", chip: "bg-info-bg text-info" },
  PICKED_UP: { label: "On the way", chip: "bg-info-bg text-info" },
  DELIVERED: { label: "Received", chip: "bg-ok-bg text-ok" },
  CANCELLED: { label: "Cancelled", chip: "bg-subtle text-ink-3" },
};

type Filter = "all" | "pending" | "accepted";

const filterLabels: Record<Filter, string> = {
  all: "All dispatches",
  pending: "Pending review",
  accepted: "Accepted",
};

const ACCEPTED_STATUSES: AllocationStatus[] = [
  "ACCEPTED",
  "READY_FOR_PICKUP",
  "PICKED_UP",
];

function matchesFilter(a: AgencyAllocationResponse, filter: Filter) {
  if (filter === "pending") return a.status === "PENDING";
  if (filter === "accepted")
    return !!a.status && ACCEPTED_STATUSES.includes(a.status);
  return true;
}

const pickupText = (a: AgencyAllocationResponse) =>
  a.pickupScheduledAt
    ? formatDateTime(a.pickupScheduledAt)
    : a.scheduledDate
      ? formatDate(a.scheduledDate)
      : "–";

const totalQty = (a: AgencyAllocationResponse) =>
  (a.items ?? []).reduce((sum, i) => sum + (i.allocatedQty ?? 0), 0);

function Dispatches() {
  const [filter, setFilter] = useState<Filter>("all");
  const queryClient = useQueryClient();

  const {
    data: allocations = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ALLOCATIONS_QUERY_KEY,
    queryFn: getDispatchAllocations,
  });

  const [lorryFormFor, setLorryFormFor] = useState<string | null>(null);

  const [rejectFormFor, setRejectFormFor] = useState<string | null>(null);

  const { data: shipmentTrips = [] } = useQuery({
    queryKey: SHIPMENT_TRIPS_QUERY_KEY,
    queryFn: getShipmentTrips,
  });

  const refreshAfterShipment = () =>
    AFTER_SHIPMENT_CHANGE.forEach((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    );

  const sendLorry = useMutation({
    mutationFn: (request: CreateShipmentTripRequest) =>
      createShipmentTrip(request),
    onSuccess: () => {
      setLorryFormFor(null);
      refreshAfterShipment();
    },
  });

  const markArrived = useMutation({
    mutationFn: (shipmentTripId: string) => markShipmentArrived(shipmentTripId),
    onSuccess: refreshAfterShipment,
  });

  const review = useMutation({
    mutationFn: ({
      id,
      outcome,
      comments,
    }: {
      id: string;
      outcome: ReviewOutcome;
      comments?: string;
    }) => reviewDispatchAllocation(id, { outcome, comments }),
    onSuccess: () => {
      setRejectFormFor(null);
      queryClient.invalidateQueries({ queryKey: ALLOCATIONS_QUERY_KEY });
    },
  });

  const actionError = review.error ?? sendLorry.error ?? markArrived.error;
  const visible = allocations.filter((a) => matchesFilter(a, filter));
  const counts: Record<Filter, number> = {
    all: allocations.length,
    pending: allocations.filter((a) => matchesFilter(a, "pending")).length,
    accepted: allocations.filter((a) => matchesFilter(a, "accepted")).length,
  };

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Dispatches
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          Review incoming shipments from the warehouse and plan the next step.
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-2 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap gap-1">
          {(Object.keys(filterLabels) as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm transition-colors duration-150 ${
                filter === key
                  ? "bg-brand font-semibold text-white"
                  : "text-ink-2 hover:bg-subtle hover:text-ink"
              }`}
            >
              {filterLabels[key]}{" "}
              <span
                className={`ml-1 rounded-full px-1.5 text-xs tabular-nums ${filter === key ? "bg-white/20" : "bg-subtle text-ink-3"}`}
              >
                {counts[key]}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-[22px] border border-line bg-surface p-5 md:p-6">
        <h2 className="mb-4 text-base font-bold text-ink md:text-lg">
          Incoming dispatches
        </h2>

        <div className="hidden grid-cols-4 gap-4 rounded-xl bg-subtle px-4 py-2.5 text-[11px] font-medium text-ink-2 md:grid">
          <span>Dispatch / loading bay</span>
          <span>Pickup</span>
          <span>Products / cartons</span>
          <span>Status</span>
        </div>

        <div className="mt-2 flex flex-col gap-2">
          {isLoading && <TruckLoader size="sm" label="Loading dispatches…" />}

          {isError && (
            <p className="py-8 text-center text-sm text-bad">
              {error instanceof Error
                ? error.message
                : "Could not load dispatches."}
            </p>
          )}

          {actionError && (
            <p className="rounded-xl bg-bad-bg px-4 py-2 text-sm text-bad">
              {errorText(actionError, "Could not save the change.")}
            </p>
          )}

          {visible.map((a) => {
            const status = a.status ? statusView[a.status] : null;
            const items = a.items ?? [];
            const id = a.dispatchAllocationId ?? "";
            const isSaving = review.isPending && review.variables?.id === id;
            const lorry = shipmentTrips.find(
              (t) => t.shipmentTripId === a.shipmentTripId,
            );
            const canSendLorry =
              !a.shipmentTripId &&
              !!a.status &&
              SENDABLE_STATUSES.includes(a.status);

            return (
              <div
                key={a.dispatchAllocationId}
                className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-line px-4 py-3 text-sm transition-colors hover:bg-subtle md:grid-cols-4 md:items-center md:gap-y-0"
              >
                <p className="col-span-2 font-semibold text-ink md:col-span-1">
                  {dispatchCode(a.dispatchAllocationId)} • Bay{" "}
                  {a.loadingBay ?? "–"}
                </p>

                <div>
                  <p className="text-[11px] text-ink-3 md:hidden">Pickup</p>
                  <p className="text-xs text-ink md:text-sm">{pickupText(a)}</p>
                </div>

                <div>
                  <p className="text-[11px] text-ink-3 md:hidden">
                    Products / cartons
                  </p>
                  <p className="text-xs text-ink md:text-sm">
                    {plural(items.length, "product")} /{" "}
                    {formatUnits(totalQty(a))}
                  </p>
                </div>

                <div className="col-span-2 flex flex-wrap items-center gap-2 md:col-span-1">
                  {status && (
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.chip}`}
                    >
                      {status.label}
                    </span>
                  )}

                  {a.status === "PENDING" && id && (
                    <>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() =>
                          review.mutate({ id, outcome: "ACCEPTED" })
                        }
                        className={primaryBtn}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => setRejectFormFor(id)}
                        className={secondaryBtn}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {canSendLorry && lorryFormFor !== id && (
                    <button
                      type="button"
                      onClick={() => setLorryFormFor(id)}
                      className={primaryBtn}
                    >
                      Send lorry
                    </button>
                  )}

                  {lorry?.status && (
                    <span className="inline-block rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-ink-2">
                      {lorryLabel[lorry.status]}
                    </span>
                  )}

                  {lorry?.status === "IN_TRANSIT" && lorry.shipmentTripId && (
                    <button
                      type="button"
                      disabled={markArrived.isPending}
                      onClick={() => markArrived.mutate(lorry.shipmentTripId!)}
                      className={primaryBtn}
                    >
                      {markArrived.isPending ? "Saving…" : "Mark arrived"}
                    </button>
                  )}
                </div>

                {lorryFormFor === id && (
                  <SendLorryForm
                    dispatchAllocationId={id}
                    isSaving={sendLorry.isPending}
                    onSubmit={(request) => sendLorry.mutate(request)}
                    onCancel={() => setLorryFormFor(null)}
                  />
                )}

                {rejectFormFor === id && (
                  <RejectForm
                    isSaving={isSaving}
                    onSubmit={(reason) =>
                      review.mutate({
                        id,
                        outcome: "REJECTED",
                        comments: reason,
                      })
                    }
                    onCancel={() => setRejectFormFor(null)}
                  />
                )}
              </div>
            );
          })}

          {!isLoading && !isError && visible.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-3">
              No dispatches in this view.
            </p>
          )}
        </div>

        <p className="mt-3 text-xs text-ink-3">
          Showing {visible.length} of {allocations.length} dispatches
        </p>
      </section>
    </div>
  );
}

export default Dispatches;
