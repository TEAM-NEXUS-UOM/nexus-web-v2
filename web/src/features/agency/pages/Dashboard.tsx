import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { getAgencyById } from "../../../shared/services/agencyService";
import { getAgencyDashboardSummary } from "../../../shared/services/agencyDashboardService";
import { useAuth } from "../../../shared/components/auth";
import type { TripNextAction } from "../../../shared/types/agencyDashboard.types";
import type { TripStatus } from "../../../shared/types/trip.types";
import TruckLoader from "../../../shared/components/TruckLoader";
import { dispatchCode } from "../utils/format";

const card = "rounded-[22px] border border-line bg-surface p-5 md:p-6";
const outlineBtn =
  "w-full cursor-pointer rounded-full border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-[background-color,transform] duration-150 hover:bg-subtle active:scale-[.98]";

const actionLabel: Record<TripNextAction, string> = {
  ASSIGN_DRIVER: "Assign driver",
  ASSIGN_VEHICLE: "Assign vehicle",
  CONTINUE_SETUP: "Continue setup",
  READY: "View trip",
};

const statusLabel: Partial<Record<TripStatus, string>> = {
  DRAFT: "Draft",
  PLANNED: "Planned",
  ASSIGNED: "Assigned",
};

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });


const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });


  //This makes 1 trip and 2 trips, instead of 1 trips and 2 trip. It also makes 0 trips instead of 0 trip.
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const agencyId = user?.agencyId ?? "";
  /* This gives the data in a readable format*/
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  
  
  const { data: agency, isLoading: agencyLoading } = useQuery({
    queryKey: ["agency", agencyId],
    queryFn: () => getAgencyById(agencyId),
    enabled: !!agencyId,
  });

 
  // The backend finds the agency from the token, so this does not wait for agencyId.
  const {
    data: summary,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["agencyDashboard", agencyId],
    queryFn: () => getAgencyDashboardSummary(agencyId),
  });

  const incoming = summary?.incomingDispatch ?? null;
  const incomingItems = incoming?.items ?? [];
  const incomingQty = incomingItems.reduce(
    (sum, i) => sum + (i.allocatedQty ?? 0),
    0,
  );

  const stats = [
    { label: "Dispatches to review", value: summary?.dispatchesToReview },
    { label: "Active deliveries", value: summary?.activeDeliveries },
    {
      label: "Completed stops",
      value: summary
        ? `${summary.stops.completed} / ${summary.stops.total}`
        : undefined,
    },
    { label: "Available drivers", value: summary?.availableDrivers },
  ];

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
            Hello, {user?.fullName.split(" ")[0] ?? "there"}!
          </h1>
          <p className="mt-1 text-xs text-ink-2 md:text-sm">
            {today}
            {agency?.name
              ? ` • ${agency.name}`
              : agencyLoading
                ? " • Loading"
                : ""}
          </p>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[22px] border border-line bg-surface p-4 md:p-6"
          >
            <p className="text-xs text-ink-2 md:text-sm">{s.label}</p>
            <p className="mt-3 font-display text-[28px] font-bold leading-none tracking-tight text-ink tabular-nums md:text-[34px]">
              {isLoading ? (
                <span
                  className="nx-skeleton inline-block h-8 w-16 rounded-lg align-middle"
                  aria-label="Loading"
                />
              ) : (
                (s.value ?? 0)
              )}
            </p>
          </div>
        ))}
      </section>

      {isError && (
        <p className="rounded-2xl bg-bad-bg px-4 py-3 text-sm text-bad">
          {error instanceof Error
            ? error.message
            : "Could not load the dashboard."}
        </p>
      )}

      <section className="relative isolate flex flex-col gap-4 overflow-hidden rounded-[22px] bg-brand-soft p-5 text-ink sm:flex-row dark:bg-navy dark:text-white sm:items-center sm:justify-between md:p-6">
        {/* road with a lorry: the dashboard's one illustration */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 80"
          preserveAspectRatio="xMaxYMax meet"
          className="pointer-events-none absolute bottom-0 right-0 -z-10 hidden h-full w-[520px] xl:block"
        >
          <path
            d="M0 76h400"
            stroke="var(--nx-road)"
            strokeWidth="3"
            strokeDasharray="18 12"
            strokeLinecap="round"
            opacity=".5"
          />
          {/* outlined lorry, same drawing style as the loader */}
          <g
            transform="translate(40 24)"
            fill="none"
            stroke="currentColor"
            className="text-brand dark:text-white"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity=".32"
          >
            <rect x="0" y="4" width="60" height="32" rx="5" />
            <path d="M64 14h16l12 14v8H64z" />
            <path d="M0 40h92" />
            <circle
              cx="16"
              cy="44"
              r="5"
              className="fill-brand-soft dark:fill-navy"
            />
            <circle
              cx="78"
              cy="44"
              r="5"
              className="fill-brand-soft dark:fill-navy"
            />
          </g>
        </svg>
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-ink md:text-2xl dark:text-white">
            Delivery planning
          </h2>
          <p className="mt-1 text-sm text-ink-2 dark:text-white/75">
            {plural(summary?.allocationsReady ?? 0, "allocation")} ready •{" "}
            {plural(summary?.tripsNeedingDriver ?? 0, "trip")} need
            {summary?.tripsNeedingDriver === 1 ? "s" : ""} a driver
          </p>
        </div>
        <button
          onClick={() => navigate("/agency/trips/new")}
          className="w-full cursor-pointer rounded-full bg-road px-6 py-3 text-sm font-bold text-[#101828] transition-[filter,transform] duration-150 hover:brightness-105 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-56"
        >
          + Create delivery trip
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className={`${card} lg:col-span-2`}>
          <h2 className="mb-4 text-base font-bold text-ink md:text-lg">
            Trips to prepare
          </h2>

          <div className="flex flex-col gap-3">
            {isLoading && <TruckLoader size="sm" label="Loading trips…" />}
            {summary?.tripsToPrepare.length === 0 && (
              <p className="text-xs text-ink-3">No trips waiting for setup.</p>
            )}
            {summary?.tripsToPrepare.map(
              ({ trip, outletCount, nextAction }) => (
                <div
                  key={trip.tripId}
                  className="flex flex-col gap-3 rounded-2xl bg-subtle p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {trip.tripName}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      {trip.tripCode} • {statusLabel[trip.status]} •{" "}
                      {formatDateTime(trip.scheduledAt)} •{" "}
                      {plural(outletCount, "outlet")}
                    </p>
                  </div>
                  <div className="sm:w-48">
                    <button className={outlineBtn}>
                      {actionLabel[nextAction]}
                    </button>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>

        <div className={card}>
          <h2 className="mb-3 text-base font-bold text-ink md:text-lg">
            Incoming dispatch
          </h2>
          {incoming ? (
            <>
              <span className="inline-block rounded-full bg-warn-bg px-2.5 py-0.5 text-xs font-semibold text-warn">
                Needs review
              </span>
              <p className="mt-3 font-display text-3xl font-bold tracking-tight text-ink">
                {dispatchCode(incoming.dispatchAllocationId)}
              </p>
              <p className="mt-2 text-xs text-ink-3">
                Bay {incoming.loadingBay ?? "–"} •{" "}
                {incoming.pickupScheduledAt
                  ? formatDateTime(incoming.pickupScheduledAt)
                  : (incoming.scheduledDate ?? "–")}
              </p>
              <p className="text-xs text-ink-3">
                {plural(incomingItems.length, "item")} / {incomingQty} units
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  className={outlineBtn}
                  onClick={() => navigate("/agency/dispatches")}
                >
                  Review dispatch
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-ink-3">
              No dispatches waiting for review.
            </p>
          )}
        </div>
      </section>

      <section className={card}>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-bold text-ink md:text-lg">
            Delivery status
          </h2>
          <button className="cursor-pointer rounded-full border border-line-strong bg-surface px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-subtle">
            Open monitoring
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-ok-bg px-3 py-1 text-ok">
            {summary?.tracking.onSchedule ?? 0} on schedule
          </span>
          <span className="rounded-full bg-warn-bg px-3 py-1 text-warn">
            {summary?.tracking.delayed ?? 0} delayed
          </span>
          <span className="rounded-full bg-subtle px-3 py-1 text-ink-2">
            {summary?.tracking.offline ?? 0} offline
          </span>
        </div>
        {summary?.latestAlert && (
          <p className="mt-2 text-xs text-ink-3">
            {summary.latestAlert.message} Last update{" "}
            {formatTime(summary.latestAlert.createdAt)}.
          </p>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
