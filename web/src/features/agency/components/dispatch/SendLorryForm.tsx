import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAvailableVehicles } from "../../../../shared/services/vehicleService";
import { getAllDrivers } from "../../../../shared/services/driverServices";
import { getAllAgents } from "../../../../shared/services/agentService";
import type { CreateShipmentTripRequest } from "../../../../api/types";
import Avatar from "../../../../shared/components/avatar/Avatar";
import { label, outlineBtn, primaryBtn } from "../../../../shared/components/ui/styles";
import { vehicleTypeLabel } from "../../utils/format";
import { input } from "../trip-create/ui";
import OptionPicker from "./OptionPicker";
import { NavIcon } from "../../../../shared/components/layout/navIcons";

interface Props {
  dispatchAllocationId: string;
  isSaving: boolean;
  onSubmit: (request: CreateShipmentTripRequest) => void;
  onCancel: () => void;
}

const PICKUP_DAYS_AHEAD = 7;
const DAY_MS = 24 * 60 * 60_000;

const pad2 = (n: number) => String(n).padStart(2, "0");
// datetime-local needs "yyyy-mm-ddTHH:mm" in local time.
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

type Errors = Partial<Record<"vehicle" | "driver" | "agent" | "pickup", string>>;

/** Lets the agency manager pick the lorry, driver and agent that collect an allocation. */
function SendLorryForm({ dispatchAllocationId, isSaving, onSubmit, onCancel }: Props) {
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [agentId, setAgentId] = useState("");
  const [pickupAt, setPickupAt] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  const vehicles = useQuery({ queryKey: ["availableVehicles"], queryFn: getAvailableVehicles });
  const drivers = useQuery({ queryKey: ["agencyDrivers"], queryFn: getAllDrivers });
  const agents = useQuery({ queryKey: ["agencyAgents"], queryFn: getAllAgents });

  const activeDrivers = (drivers.data ?? []).filter((d) => d.availability === "AVAILABLE");
  const activeAgents = (agents.data ?? []).filter((a) => a.accountStatus === "ACTIVE");

  const now = new Date();
  const minPickup = toLocalInput(now);
  const maxPickup = toLocalInput(new Date(now.getTime() + PICKUP_DAYS_AHEAD * DAY_MS));

  const errors: Errors = {};
  if (!vehicleId) errors.vehicle = "Choose a vehicle.";
  if (!driverId) errors.driver = "Choose a driver.";
  if (!agentId) errors.agent = "Choose an agent.";
  if (pickupAt && pickupAt < minPickup) errors.pickup = "Pickup time is in the past.";
  else if (pickupAt && pickupAt > maxPickup)
    errors.pickup = `Pickup must be within ${PICKUP_DAYS_AHEAD} days.`;
  const shown = showErrors ? errors : {};

  return (
    <form
      className="col-span-full mt-2 flex flex-col gap-4 rounded-2xl bg-subtle p-4"
      onSubmit={(e) => {
        e.preventDefault();
        setShowErrors(true);
        if (Object.keys(errors).length > 0) return;
        onSubmit({
          dispatchAllocationId,
          vehicleId,
          driverId,
          agentId,
          expectedPickupAt: pickupAt
            ? new Date(pickupAt).toISOString()
            : undefined,
        });
      }}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-1.5">
          <span className={label}>Vehicle</span>
          <OptionPicker
            icon={
              <span className="text-ink-3">
                <NavIcon name="truck" />
              </span>
            }
            placeholder="Select a vehicle"
            emptyText="No free vehicles right now."
            isLoading={vehicles.isLoading}
            hasError={!!shown.vehicle}
            value={vehicleId}
            onChange={setVehicleId}
            options={(vehicles.data ?? []).map((v) => ({
              id: v.vehicleId,
              label: v.regNo,
              meta: `${vehicleTypeLabel[v.vehicleType]} • ${v.capacityKg.toLocaleString("en-US")} kg`,
            }))}
          />
          {shown.vehicle && (
            <span className="text-xs text-bad">{shown.vehicle}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={label}>Driver</span>
          <OptionPicker
            icon={
              <span className="text-ink-3">
                <NavIcon name="team" />
              </span>
            }
            placeholder="Select a driver"
            emptyText="No active drivers."
            isLoading={drivers.isLoading}
            hasError={!!shown.driver}
            value={driverId}
            onChange={setDriverId}
            options={activeDrivers.map((d) => ({
              id: d.driverId,
              label: d.fullName,
              meta: `Licence ${d.licenseNo}`,
              leading: <Avatar name={d.fullName} seed={d.driverId} size="xs" />,
            }))}
          />
          {shown.driver && (
            <span className="text-xs text-bad">{shown.driver}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={label}>Agent</span>
          <OptionPicker
            icon={
              <span className="text-ink-3">
                <NavIcon name="team" />
              </span>
            }
            placeholder="Select an agent"
            emptyText="No active agents."
            isLoading={agents.isLoading}
            hasError={!!shown.agent}
            value={agentId}
            onChange={setAgentId}
            options={activeAgents.map((a) => ({
              id: a.userId,
              label: a.fullName,
              meta: a.employeeCode,
              leading: <Avatar name={a.fullName} seed={a.userId} size="xs" />,
            }))}
          />
          {shown.agent && (
            <span className="text-xs text-bad">{shown.agent}</span>
          )}
        </div>

        <label className="flex flex-col gap-1.5">
          <span className={label}>Expected pickup (optional)</span>
          <input
            type="datetime-local"
            min={minPickup}
            max={maxPickup}
            aria-invalid={!!shown.pickup}
            className={`${input} ${shown.pickup ? "border-bad" : ""}`}
            value={pickupAt}
            onChange={(e) => setPickupAt(e.target.value)}
          />
          {shown.pickup && (
            <span className="text-xs text-bad">{shown.pickup}</span>
          )}
        </label>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className={outlineBtn} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={primaryBtn} disabled={isSaving}>
          {isSaving ? "Sending…" : "Send lorry"}
        </button>
      </div>
    </form>
  );
}

export default SendLorryForm;
