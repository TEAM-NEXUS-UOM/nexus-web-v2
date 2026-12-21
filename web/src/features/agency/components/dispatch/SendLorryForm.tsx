import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAvailableVehicles } from "../../../../shared/services/vehicleService";
import { getAllDrivers } from "../../../../shared/services/driverServices";
import type { CreateShipmentTripRequest } from "../../../../api/types";
import { vehicleTypeLabel } from "../../utils/format";

interface Props {
  dispatchAllocationId: string;
  isSaving: boolean;
  onSubmit: (request: CreateShipmentTripRequest) => void;
  onCancel: () => void;
}

const field =
  "h-10 w-full rounded-xl border border-line-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none";
const label = "mb-1 block text-xs font-medium text-ink-2";
const PICKUP_DAYS_AHEAD = 7;

const pad2 = (n: number) => String(n).padStart(2, "0");
// datetime-local needs "yyyy-mm-ddTHH:mm" in local time.
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

/** Lets the agency manager pick a lorry and driver to collect an allocation. */
function SendLorryForm({
  dispatchAllocationId,
  isSaving,
  onSubmit,
  onCancel,
}: Props) {
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [pickupAt, setPickupAt] = useState("");

  const { data: vehicles = [], isLoading: vehiclesLoading } = useQuery({
    queryKey: ["availableVehicles"],
    queryFn: getAvailableVehicles,
  });

  const { data: drivers = [], isLoading: driversLoading } = useQuery({
    queryKey: ["agencyDrivers"],
    queryFn: getAllDrivers,
  });
  const activeDrivers = drivers.filter((d) => d.availability === "AVAILABLE");

  const now = new Date();
  const minPickup = toLocalInput(now);
  const maxPickup = toLocalInput(
    new Date(now.getTime() + PICKUP_DAYS_AHEAD * 24 * 60 * 60_000),
  );
  const pickupError =
    pickupAt && pickupAt < minPickup
      ? "Pickup time is in the past."
      : pickupAt && pickupAt > maxPickup
        ? `Pickup must be within ${PICKUP_DAYS_AHEAD} days.`
        : null;

  const canSubmit = !!vehicleId && !!driverId && !pickupError && !isSaving;

  return (
    <form
      className="col-span-2 mt-2 grid gap-3 rounded-xl bg-subtle p-3 md:col-span-4 md:grid-cols-4 md:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        onSubmit({
          dispatchAllocationId,
          vehicleId,
          driverId,
          // datetime-local gives local time without seconds or zone.
          expectedPickupAt: pickupAt
            ? new Date(pickupAt).toISOString()
            : undefined,
        });
      }}
    >
      <div>
        <label className={label} htmlFor={`vehicle-${dispatchAllocationId}`}>
          Lorry
        </label>
        <select
          id={`vehicle-${dispatchAllocationId}`}
          className={field}
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
          required
        >
          <option value="">
            {vehiclesLoading
              ? "Loading…"
              : vehicles.length === 0
                ? "No free vehicles"
                : "Select a vehicle"}
          </option>
          {vehicles.map((v) => (
            <option key={v.vehicleId} value={v.vehicleId}>
              {v.regNo} • {vehicleTypeLabel[v.vehicleType]} • {v.capacityKg} kg
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor={`driver-${dispatchAllocationId}`}>
          Driver
        </label>
        <select
          id={`driver-${dispatchAllocationId}`}
          className={field}
          value={driverId}
          onChange={(e) => setDriverId(e.target.value)}
          required
        >
          <option value="">
            {driversLoading
              ? "Loading…"
              : activeDrivers.length === 0
                ? "No active drivers"
                : "Select a driver"}
          </option>
          {activeDrivers.map((d) => (
            <option key={d.driverId} value={d.driverId}>
              {d.fullName} • {d.licenseNo}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor={`pickup-${dispatchAllocationId}`}>
          Expected pickup (optional)
        </label>
        <input
          id={`pickup-${dispatchAllocationId}`}
          type="datetime-local"
          min={minPickup}
          max={maxPickup}
          aria-invalid={!!pickupError}
          className={`${field} ${pickupError ? "border-bad" : ""}`}
          value={pickupAt}
          onChange={(e) => setPickupAt(e.target.value)}
        />
        {pickupError && <p className="mt-1 text-xs text-bad">{pickupError}</p>}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!canSubmit}
          className="h-10 flex-1 cursor-pointer rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Sending…" : "Send lorry"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-10 cursor-pointer rounded-full border border-line-strong px-4 text-sm font-semibold text-ink-2 hover:bg-surface"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default SendLorryForm;
