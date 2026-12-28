import { type Id } from "../types/common";
import { type Trip } from "../types/trip.types";
import { type TripStop } from "../types/tripStop.types";
import {
  type CreateDeliveryTripInput,
  type TripListItem,
} from "../types/tripPlanning.types";

import type {
  CreateTripRequest,
  TripResponse,
  TripStopResponse,
} from "../../api/types";
import { apiRequest } from "./api";
import { getAllVehicles } from "./vehicleService";
import { getAllDrivers } from "./driverServices";
import { getAllAgents } from "./agentService";
import {
  getAgencyOutlets,
  getAllocationDrafts,
  markAllocationsAssigned,
} from "./outletAllocationService";
import { type RetailOutlet } from "../types/retailOutlet.types";

const TRIPS_ENDPOINT = "/api/trips";
const MINUTES_PER_STOP = 20; // placeholder ETA until real route calculation exists
const SHORT_ID_LENGTH = 8;
const DEFAULT_TRIP_NAME = "Delivery trip";
const START_OF_DAY = "T00:00:00";

type BackendStopStatus = NonNullable<TripStopResponse["status"]>;

// The web app calls a finished stop "DELIVERED".
const STOP_STATUS: Record<BackendStopStatus, TripStop["status"]> = {
  PENDING: "PENDING",
  ARRIVED: "ARRIVED",
  COMPLETED: "DELIVERED",
  SKIPPED: "SKIPPED",
  FAILED: "FAILED",
};

/** Maps a backend trip to the shape the agency screens use. */
function toTrip(t: TripResponse): Trip {
  const firstStop = [...(t.stops ?? [])].sort(
    (a, b) => (a.stopSequence ?? 0) - (b.stopSequence ?? 0),
  )[0];
  const tripId = t.tripId ?? "";
  return {
    tripId,
    tripCode: `TRP-${tripId.slice(0, SHORT_ID_LENGTH).toUpperCase()}`,
    tripName: DEFAULT_TRIP_NAME,
    agencyId: t.agencyId ?? "",
    tripType: "DELIVERY",
    status: t.status ?? "PLANNED",
    scheduledAt:
      firstStop?.plannedArrivalAt ??
      (t.tripDate ? `${t.tripDate}${START_OF_DAY}` : ""),
    vehicleId: t.vehicleId ?? null,
    driverId: t.driverId ?? null,
    agentId: t.agentId ?? null,
    startedAt: t.startedAt ?? null,
    completedAt: t.endedAt ?? null,
    createdAt: "",
    updatedAt: "",
  };
}

function toTripStop(s: TripStopResponse): TripStop {
  return {
    tripStopId: s.tripStopId ?? "",
    tripId: s.tripId ?? "",
    outletId: s.outletId ?? "",
    retailOrderId: "",
    sequence: s.stopSequence ?? 0,
    status: s.status ? STOP_STATUS[s.status] : "PENDING",
    eta: s.plannedArrivalAt ?? null,
    arrivedAt: s.actualArrivalAt ?? null,
    deliveredAt: s.completedAt ?? null,
    failureReason: s.failureReason ?? null,
  };
}

/** Trips of the signed-in manager's agency; pass a date (yyyy-mm-dd) to get one day only. */
export async function getTripResponses(date?: string): Promise<TripResponse[]> {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  return apiRequest<TripResponse[]>(`${TRIPS_ENDPOINT}${query}`);
}

export async function getTripById(tripId: Id): Promise<TripResponse> {
  return apiRequest<TripResponse>(`${TRIPS_ENDPOINT}/${tripId}`);
}

/** Trips of the signed-in manager's agency (the backend reads the agency from the token). */
export async function getAgencyTrips(): Promise<Trip[]> {
  const trips = await getTripResponses();
  return trips.map(toTrip);
}

export async function getTripStops(): Promise<TripStop[]> {
  const trips = await getTripResponses();
  return trips.flatMap((t) => (t.stops ?? []).map(toTripStop));
}

/** Delivery trips with their vehicle, driver, agent and stop progress. */
export async function getDeliveryTripList(): Promise<TripListItem[]> {
  const [trips, vehicles, drivers, agents] = await Promise.all([
    getTripResponses(),
    getAllVehicles(),
    getAllDrivers(),
    getAllAgents(),
  ]);

  return trips.map((response) => {
    const trip = toTrip(response);
    const stops = (response.stops ?? []).map(toTripStop);
    return {
      trip,
      vehicle: vehicles.find((v) => v.vehicleId === trip.vehicleId) ?? null,
      driver: drivers.find((d) => d.driverId === trip.driverId) ?? null,
      agent: agents.find((a) => a.userId === trip.agentId) ?? null,
      outletCount: new Set(stops.map((s) => s.outletId)).size,
      stopsTotal: stops.length,
      stopsDelivered: stops.filter((s) => s.status === "DELIVERED").length,
      stopsFailed: stops.filter((s) => s.status === "FAILED").length,
    };
  });
}

/** "yyyy-mm-ddTHH:mm:ss" local time plus some minutes, as an ISO string for the backend. */
function plannedArrival(scheduledAt: string, minutes: number): string {
  const d = new Date(scheduledAt);
  d.setMinutes(d.getMinutes() + minutes);
  return d.toISOString();
}

/** Saves a delivery trip in the backend, one stop per chosen allocation, in order. */
export async function createDeliveryTrip(
  input: CreateDeliveryTripInput,
): Promise<Trip> {
  const drafts = getAllocationDrafts(input.outletAllocationIds);
  if (drafts.length === 0) {
    throw new Error("Select at least one allocation.");
  }
  if (drafts.some((d) => d.status !== "READY")) {
    throw new Error("One of the selected allocations is no longer ready.");
  }

  const request: CreateTripRequest = {
    agentId: input.agentId,
    vehicleId: input.vehicleId,
    driverId: input.driverId,
    tripDate: input.scheduledAt.slice(0, 10),
    stops: drafts.map((draft, index) => ({
      outletId: draft.outletId,
      stopSequence: index + 1,
      plannedArrivalAt: plannedArrival(
        input.scheduledAt,
        MINUTES_PER_STOP * (index + 1),
      ),
      items: draft.lines.map((line) => ({
        productId: line.productId,
        quantity: line.quantity,
      })),
    })),
  };

  const response = await apiRequest<TripResponse>(TRIPS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(request),
  });

  const trip = toTrip(response);
  markAllocationsAssigned(input.outletAllocationIds, trip.tripId);

  // The backend does not store a trip name or area; keep what the manager typed for the summary.
  return {
    ...trip,
    tripName: input.tripName,
    operationalArea: input.operationalArea,
  };
}

/** One stop of a trip with the outlet it visits (null if the outlet is closed or unknown). */
export interface TripStopLocation {
  stop: TripStop;
  outlet: RetailOutlet | null;
}

/** A trip's stops in order, each with its outlet's name and map location. */
export async function getTripStopLocations(
  tripId: Id,
): Promise<TripStopLocation[]> {
  const [trip, outlets] = await Promise.all([
    getTripById(tripId),
    getAgencyOutlets(),
  ]);
  return (trip.stops ?? [])
    .map(toTripStop)
    .sort((a, b) => a.sequence - b.sequence)
    .map((stop) => ({
      stop,
      outlet: outlets.find((o) => o.outletId === stop.outletId) ?? null,
    }));
}
