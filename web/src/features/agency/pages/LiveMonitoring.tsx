import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import {
  getDeliveryTripList,
  getTripStopLocations,
} from "../../../shared/services/tripService";
import { type TripStatus } from "../../../shared/types/trip.types";
import TruckLoader from "../../../shared/components/TruckLoader";
import OutletMap from "../components/map/OutletMap";
import Avatar from "../../../shared/components/avatar/Avatar";
import { formatDateTime, plural } from "../utils/format";
import {
  FINISHED_STOP_STATUSES,
  stopStatusPill,
  tripStatusPill,
} from "../utils/tripStatus";

const card = "rounded-[22px] border border-line bg-surface p-5 md:p-6";
const pill =
  "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold";

const REFRESH_MS = 30_000; // poll the backend so the page stays current
const TRIP_PARAM = "trip";

// Trips worth watching first; finished and cancelled ones go to the bottom.
const STATUS_ORDER: TripStatus[] = [
  "IN_PROGRESS",
  "ASSIGNED",
  "PLANNED",
  "DRAFT",
  "COMPLETED",
  "CANCELLED",
];

const errorText = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

function LiveMonitoring() {
  const [searchParams, setSearchParams] = useSearchParams();

  const trips = useQuery({
    queryKey: ["agencyTrips", "monitoring"],
    queryFn: () => getDeliveryTripList(),
    refetchInterval: REFRESH_MS,
  });

  const list = [...(trips.data ?? [])].sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.trip.status) -
        STATUS_ORDER.indexOf(b.trip.status) ||
      new Date(b.trip.scheduledAt).getTime() -
        new Date(a.trip.scheduledAt).getTime(),
  );

  // The trip in the URL, or the first in the list when none is chosen.
  const selectedId =
    searchParams.get(TRIP_PARAM) ?? list[0]?.trip.tripId ?? null;

  const stops = useQuery({
    queryKey: ["tripStopLocations", selectedId],
    queryFn: () => getTripStopLocations(selectedId!),
    enabled: !!selectedId,
    refetchInterval: REFRESH_MS,
  });

  const selected = list.find((i) => i.trip.tripId === selectedId) ?? null;

  const selectTrip = (tripId: string) =>
    setSearchParams({ [TRIP_PARAM]: tripId }, { replace: true });

  const stopRows = stops.data ?? [];

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Live monitoring
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          Pick a trip to see the retail outlets it visits. Updates every{" "}
          {REFRESH_MS / 1000} seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Trip list */}
        <section className={`${card} lg:col-span-1`}>
          <h2 className="mb-3 text-base font-bold text-ink">Delivery trips</h2>

          {trips.isLoading && <TruckLoader size="sm" label="Loading trips…" />}
          {trips.isError && (
            <p className="text-sm text-bad">
              {errorText(trips.error, "Could not load trips.")}
            </p>
          )}
          {!trips.isLoading && !trips.isError && list.length === 0 && (
            <p className="text-sm text-ink-3">No delivery trips yet.</p>
          )}

          <div className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto pr-1">
            {list.map((item) => {
              const status = tripStatusPill[item.trip.status];
              const active = item.trip.tripId === selectedId;
              return (
                <button
                  key={item.trip.tripId}
                  type="button"
                  onClick={() => selectTrip(item.trip.tripId)}
                  aria-pressed={active}
                  className={`flex cursor-pointer flex-col gap-1 rounded-2xl border p-3 text-left transition-colors duration-150 ${
                    active
                      ? "border-brand bg-brand-soft"
                      : "border-line hover:bg-subtle"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {item.trip.tripCode}
                    </span>
                    <span className={`${pill} ${status.className}`}>
                      {status.text}
                    </span>
                  </span>
                  <span className="text-xs text-ink-3">
                    {formatDateTime(item.trip.scheduledAt)} •{" "}
                    {plural(item.outletCount, "outlet")}
                  </span>
                  <span className="text-xs text-ink-2">
                    {item.driver?.fullName ?? "No driver"} •{" "}
                    {item.vehicle?.regNo ?? "No vehicle"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Map and stops of the chosen trip */}
        <section className={`${card} lg:col-span-2`}>
          {!selected ? (
            <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-2 text-center">
              <p className="text-sm font-semibold text-ink">No trip selected</p>
              <p className="max-w-xs text-xs text-ink-3">
                Choose a trip on the left to see its retail outlets on the map.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-ink md:text-lg">
                    {selected.trip.tripCode}
                  </h2>
                  <p className="text-xs text-ink-3">
                    {formatDateTime(selected.trip.scheduledAt)} • Agent{" "}
                    {selected.agent?.fullName ?? "–"}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-3">
                    {[
                      {
                        role: "Driver",
                        person: selected.driver && {
                          name: selected.driver.fullName,
                          seed: selected.driver.driverId,
                        },
                      },
                      {
                        role: "Agent",
                        person: selected.agent && {
                          name: selected.agent.fullName,
                          seed: selected.agent.userId,
                        },
                      },
                    ].map(({ role, person }) =>
                      person ? (
                        <span key={role} className="flex items-center gap-2">
                          <Avatar
                            name={person.name}
                            seed={person.seed}
                            size="sm"
                          />
                          <span className="leading-tight">
                            <span className="block text-xs font-semibold text-ink">
                              {person.name}
                            </span>
                            <span className="block text-[11px] text-ink-3">
                              {role}
                            </span>
                          </span>
                        </span>
                      ) : null,
                    )}
                  </div>
                  <span className="text-xs text-ink-2">
                    {selected.stopsDelivered} / {selected.stopsTotal} stops
                    delivered
                  </span>
                </div>
              </div>

              {stops.isLoading ? (
                <TruckLoader label="Loading outlets…" className="h-80" />
              ) : stops.isError ? (
                <p className="text-sm text-bad">
                  {errorText(stops.error, "Could not load the trip's outlets.")}
                </p>
              ) : (
                <>
                  <OutletMap
                    points={stopRows.flatMap(({ stop, outlet }) =>
                      outlet
                        ? [
                            {
                              id: stop.tripStopId,
                              name: outlet.name,
                              badge: String(stop.sequence),
                              detail: `${outlet.city} • ${stopStatusPill[stop.status].text}`,
                              latitude: outlet.latitude,
                              longitude: outlet.longitude,
                              muted: FINISHED_STOP_STATUSES.includes(
                                stop.status,
                              ),
                            },
                          ]
                        : [],
                    )}
                  />

                  <ol className="flex flex-col divide-y divide-line">
                    {stopRows.map(({ stop, outlet }) => {
                      const status = stopStatusPill[stop.status];
                      return (
                        <li
                          key={stop.tripStopId}
                          className="flex items-center gap-3 py-2.5"
                        >
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">
                            {stop.sequence}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">
                              {outlet?.name ?? "Unknown outlet"}
                            </p>
                            <p className="truncate text-xs text-ink-3">
                              {outlet
                                ? `${outlet.city} • ${outlet.line1}`
                                : "Outlet is closed or not in this agency"}
                            </p>
                          </div>
                          <span className={`${pill} ${status.className}`}>
                            {status.text}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default LiveMonitoring;
