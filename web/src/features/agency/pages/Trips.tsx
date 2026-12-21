import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../shared/components/auth";
import { getDeliveryTripList } from "../../../shared/services/tripService";
import { type TripStatus } from "../../../shared/types/trip.types";
import { type TripListItem } from "../../../shared/types/tripPlanning.types";
import { formatDateTime, plural } from "../utils/format";
import TruckLoader from "../../../shared/components/TruckLoader";

const card = "rounded-[22px] border border-line bg-surface p-5 md:p-6";
const pill = "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold";

type TripTab = "ONGOING" | "SCHEDULED" | "COMPLETED";

const tabs: {
  tab: TripTab;
  text: string;
  statuses: TripStatus[];
  empty: string;
}[] = [
  {
    tab: "ONGOING",
    text: "Ongoing",
    statuses: ["IN_PROGRESS"],
    empty: "No trips are on the road right now.",
  },
  {
    tab: "SCHEDULED",
    text: "Scheduled",
    statuses: ["DRAFT", "PLANNED", "ASSIGNED"],
    empty: "No trips are scheduled.",
  },
  {
    tab: "COMPLETED",
    text: "Completed",
    statuses: ["COMPLETED"],
    empty: "No completed trips yet.",
  },
];

const statusPill: Record<TripStatus, { text: string; className: string }> = {
  DRAFT: { text: "Draft", className: "bg-line text-ink-2" },
  PLANNED: { text: "Planned", className: "bg-warn-bg text-warn" },
  ASSIGNED: { text: "Assigned", className: "bg-info-bg text-info" },
  IN_PROGRESS: {
    text: "In progress",
    className: "bg-brand-soft text-brand-ink",
  },
  COMPLETED: { text: "Completed", className: "bg-ok-bg text-ok" },
  CANCELLED: { text: "Cancelled", className: "bg-bad-bg text-bad" },
};

const byTime = (a: string, b: string) =>
  new Date(a).getTime() - new Date(b).getTime();

function missingResources(item: TripListItem): string[] {
  const missing: string[] = [];
  if (!item.vehicle) missing.push("vehicle");
  if (!item.driver) missing.push("driver");
  if (!item.agent) missing.push("agent");
  return missing;
}

function TripRow({ item, tab }: { item: TripListItem; tab: TripTab }) {
  const { trip } = item;
  const status = statusPill[trip.status];
  const missing = missingResources(item);
  const progress =
    item.stopsTotal > 0
      ? Math.round((item.stopsDelivered / item.stopsTotal) * 100)
      : 0;

  const resources = [
    { title: "Vehicle", value: item.vehicle?.regNo },
    { title: "Driver", value: item.driver?.fullName },
    { title: "Agent", value: item.agent?.fullName },
  ];

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-transparent bg-subtle p-4 transition-colors hover:border-line lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 lg:w-1/3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-ink">{trip.tripName}</p>
          <span className={`${pill} ${status.className}`}>{status.text}</span>
        </div>
        <p className="mt-0.5 text-xs text-ink-3">
          {trip.tripCode} • {formatDateTime(trip.scheduledAt)} •{" "}
          {plural(item.outletCount, "outlet")}
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3 text-xs lg:w-1/3">
        {resources.map((r) => (
          <div key={r.title} className="min-w-0">
            <dt className="text-xs font-medium text-ink-3">{r.title}</dt>
            <dd
              className={`truncate ${r.value ? "font-medium text-ink" : "text-ink-3"}`}
            >
              {r.value ?? "Not assigned"}
            </dd>
          </div>
        ))}
      </dl>

      <div className="text-xs lg:w-56">
        {tab === "SCHEDULED" ? (
          missing.length > 0 ? (
            <p className="font-medium text-warn">Needs {missing.join(", ")}</p>
          ) : (
            <p className="font-medium text-ok">Ready to depart</p>
          )
        ) : (
          <>
            <div className="flex justify-between text-ink-2">
              <span>
                {item.stopsDelivered} / {item.stopsTotal} stops delivered
              </span>
              {item.stopsFailed > 0 && (
                <span className="font-medium text-bad">
                  {item.stopsFailed} failed
                </span>
              )}
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${tab === "COMPLETED" ? "bg-ok-solid" : "bg-brand"}`}
                style={{ width: `${progress}%` }}
              />
            </div>
            {tab === "COMPLETED" && trip.completedAt && (
              <p className="mt-1.5 text-ink-3">
                Completed {formatDateTime(trip.completedAt)}
              </p>
            )}
          </>
        )}
      </div>
    </li>
  );
}

function Trips() {
  const { user } = useAuth();
  const agencyId = user?.agencyId ?? "";
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TripTab>("ONGOING");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["agencyTrips", agencyId],
    queryFn: () => getDeliveryTripList(agencyId),
    enabled: !!agencyId,
  });

  const itemsFor = (tab: TripTab) => {
    const { statuses } = tabs.find((t) => t.tab === tab)!;
    const list = items.filter((i) => statuses.includes(i.trip.status));
    // Completed: newest first. Others: soonest first.
    return tab === "COMPLETED"
      ? list.sort((a, b) =>
          byTime(
            b.trip.completedAt ?? b.trip.scheduledAt,
            a.trip.completedAt ?? a.trip.scheduledAt,
          ),
        )
      : list.sort((a, b) => byTime(a.trip.scheduledAt, b.trip.scheduledAt));
  };

  const current = tabs.find((t) => t.tab === activeTab)!;
  const visible = itemsFor(activeTab);

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
            Delivery trips
          </h1>
          <p className="mt-1 text-xs text-ink-2 md:text-sm">
            Follow trips on the road, check scheduled trips and review completed
            deliveries.
          </p>
        </div>
        <button
          onClick={() => navigate("/agency/trips/new")}
          className="w-full cursor-pointer rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-56"
        >
          + Create delivery trip
        </button>
      </div>

      <section className={card}>
        <div
          role="tablist"
          className="mb-5 inline-flex flex-wrap gap-1 rounded-full bg-subtle p-1"
        >
          {tabs.map(({ tab, text }) => {
            const active = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab)}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm transition-colors duration-150 ${
                  active
                    ? "bg-surface font-semibold text-ink shadow-sm"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                {text}{" "}
                <span
                  className={`ml-1 rounded-full px-1.5 text-xs tabular-nums ${active ? "bg-brand text-white" : "text-ink-3"}`}
                >
                  {isLoading ? "–" : itemsFor(tab).length}
                </span>
              </button>
            );
          })}
        </div>

        {isLoading && <TruckLoader label="Loading trips…" />}
        {!isLoading && visible.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line-strong px-4 py-10 text-center text-sm text-ink-3">
            {current.empty}
          </p>
        )}

        <ul className="flex flex-col gap-3">
          {visible.map((item) => (
            <TripRow key={item.trip.tripId} item={item} tab={activeTab} />
          ))}
        </ul>
      </section>
    </div>
  );
}

export default Trips;
