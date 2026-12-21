// Rules for the "Trip details" step. Plain functions, so they are easy to unit test.
import { type AllocationDetail } from "../../../../shared/types/tripPlanning.types";
import { pad2 } from "../../utils/format";
import { type TripDetails } from "./tripCreateState";

export const TRIP_NAME_MIN = 3;
export const TRIP_NAME_MAX = 60;
export const BOOKING_DAYS_AHEAD = 14; // how far ahead a trip can be planned
export const FIRST_DEPARTURE_HOUR = 6;
export const LAST_DEPARTURE_HOUR = 18;
export const SLOT_MINUTES = 30;
export const MIN_LEAD_MINUTES = 30; // a trip today must leave at least this far from now

// Several areas are kept in one text field, e.g. "Dehiwala & Ja-Ela".
export const AREA_SEPARATOR = " & ";
export const splitAreas = (area: string) =>
  area.split(AREA_SEPARATOR).map((a) => a.trim()).filter(Boolean);
export const joinAreas = (areas: string[]) => areas.join(AREA_SEPARATOR);

export type DetailErrors = Partial<
  Record<keyof TripDetails | "allocations", string>
>;

/** "yyyy-mm-dd" of a local date. */
export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export const addDays = (d: Date, days: number) => {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
};

/** Every departure slot of the day, "HH:mm". */
export function departureSlots(): string[] {
  const slots: string[] = [];
  for (let h = FIRST_DEPARTURE_HOUR; h <= LAST_DEPARTURE_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_MINUTES) {
      if (h === LAST_DEPARTURE_HOUR && m > 0) break;
      slots.push(`${pad2(h)}:${pad2(m)}`);
    }
  }
  return slots;
}

/** True when the slot on that date is too soon or already gone. */
export function isSlotPast(date: string, time: string, now: Date): boolean {
  const earliest = new Date(now.getTime() + MIN_LEAD_MINUTES * 60_000);
  return new Date(`${date}T${time}:00`) < earliest;
}

export function validateTripDetails(
  details: TripDetails,
  selected: AllocationDetail[],
  now: Date = new Date(),
): DetailErrors {
  const errors: DetailErrors = {};
  const name = details.tripName.trim();
  const today = toDateKey(now);
  const lastDay = toDateKey(addDays(now, BOOKING_DAYS_AHEAD));

  if (!name) errors.tripName = "Enter a trip name.";
  else if (name.length < TRIP_NAME_MIN)
    errors.tripName = `Use at least ${TRIP_NAME_MIN} characters.`;
  else if (name.length > TRIP_NAME_MAX)
    errors.tripName = `Use at most ${TRIP_NAME_MAX} characters.`;

  if (!details.date) errors.date = "Choose a delivery date.";
  else if (details.date < today) errors.date = "The date is in the past.";
  else if (details.date > lastDay)
    errors.date = `Plan at most ${BOOKING_DAYS_AHEAD} days ahead.`;

  if (!details.time) errors.time = "Choose a departure time.";
  else if (!departureSlots().includes(details.time))
    errors.time = "Choose one of the listed times.";
  else if (details.date && isSlotPast(details.date, details.time, now))
    errors.time = `Choose a time at least ${MIN_LEAD_MINUTES} minutes from now.`;

  const areas = splitAreas(details.area);
  if (areas.length === 0) errors.area = "Choose at least one area.";

  if (selected.length === 0)
    errors.allocations = "Choose at least one allocation.";
  else if (
    areas.length > 0 &&
    selected.some((s) => !areas.includes(s.outlet.city))
  )
    errors.allocations = "Every allocation must be in a chosen area.";

  return errors;
}
