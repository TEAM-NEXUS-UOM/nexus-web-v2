import { type TripStatus } from "../../../shared/types/trip.types";
import { type TripStopStatus } from "../../../shared/types/tripStop.types";

// Label and pill colours for trip and stop statuses, shared by Trips and Live monitoring.
export const tripStatusPill: Record<
  TripStatus,
  { text: string; className: string }
> = {
  DRAFT: { text: "Draft", className: "bg-line text-ink-2" },
  PLANNED: { text: "Planned", className: "bg-warn-bg text-warn" },
  ASSIGNED: { text: "Assigned", className: "bg-info-bg text-info" },
  IN_PROGRESS: { text: "In progress", className: "bg-brand-soft text-brand-ink" },
  COMPLETED: { text: "Completed", className: "bg-ok-bg text-ok" },
  CANCELLED: { text: "Cancelled", className: "bg-bad-bg text-bad" },
};

export const stopStatusPill: Record<
  TripStopStatus,
  { text: string; className: string }
> = {
  PENDING: { text: "Pending", className: "bg-subtle text-ink-2" },
  ARRIVED: { text: "At outlet", className: "bg-info-bg text-info" },
  DELIVERED: { text: "Delivered", className: "bg-ok-bg text-ok" },
  FAILED: { text: "Failed", className: "bg-bad-bg text-bad" },
  SKIPPED: { text: "Skipped", className: "bg-warn-bg text-warn" },
};

/** Stops that are finished are shown dimmed on the map. */
export const FINISHED_STOP_STATUSES: TripStopStatus[] = [
  "DELIVERED",
  "FAILED",
  "SKIPPED",
];
