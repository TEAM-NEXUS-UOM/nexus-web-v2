import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  UpdateDriverRequest,
  UpdateVehicleRequest,
  VehicleResponse,
} from "../../../api/types";
import { getAllAgents } from "../../../shared/services/agentService";
import {
  getFleetDrivers,
  getFleetVehicles,
  updateDriver,
  updateVehicle,
} from "../../../shared/services/fleetService";
import TruckLoader from "../../../shared/components/TruckLoader";
import ActionMenu, { type RowAction } from "../components/ActionMenu";
import { card, pill } from "../components/trip-create/ui";
import { formatDate, formatKg } from "../utils/format";

type Tab = "Vehicles" | "Drivers" | "Agents";
const TABS: Tab[] = ["Vehicles", "Drivers", "Agents"];

type VehicleStatus = NonNullable<VehicleResponse["operationalStatus"]>;

const vehicleStatus: Record<VehicleStatus, { label: string; chip: string }> = {
  AVAILABLE: { label: "Available", chip: "bg-ok-bg text-ok" },
  ON_TRIP: { label: "On trip", chip: "bg-info-bg text-info" },
  UNDER_MAINTENANCE: { label: "Maintenance", chip: "bg-warn-bg text-warn" },
  OUT_OF_SERVICE: { label: "Out of service", chip: "bg-bad-bg text-bad" },
};

const ACTIVE = { label: "Active", chip: "bg-ok-bg text-ok" };
const INACTIVE = { label: "Inactive", chip: "bg-subtle text-ink-3" };

/** One line in any of the three lists. */
type RowProps = {
  title: string;
  detail: string;
  status: { label: string; chip: string };
  actions?: RowAction[];
  isSaving?: boolean;
};

function Row({ title, detail, status, actions, isSaving = false }: RowProps) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="text-xs text-ink-3">{detail}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className={`${pill} ${status.chip}`}>{status.label}</span>
        {actions && <ActionMenu actions={actions} isSaving={isSaving} />}
      </div>
    </li>
  );
}

function FleetTeam() {
  const [tab, setTab] = useState<Tab>("Vehicles");
  const queryClient = useQueryClient();

  const vehicles = useQuery({
    queryKey: ["fleetVehicles"],
    queryFn: getFleetVehicles,
  });
  const drivers = useQuery({
    queryKey: ["fleetDrivers"],
    queryFn: getFleetDrivers,
  });
  const agents = useQuery({
    queryKey: ["agencyAgents"],
    queryFn: getAllAgents,
  });

  const saveVehicle = useMutation({
    mutationFn: (v: { id: string; changes: UpdateVehicleRequest }) =>
      updateVehicle(v.id, v.changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fleetVehicles"] });
      queryClient.invalidateQueries({ queryKey: ["availableVehicles"] });
    },
  });

  const saveDriver = useMutation({
    mutationFn: (d: { id: string; changes: UpdateDriverRequest }) =>
      updateDriver(d.id, d.changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fleetDrivers"] });
      queryClient.invalidateQueries({ queryKey: ["agencyDrivers"] });
      queryClient.invalidateQueries({ queryKey: ["agencyDashboard"] });
    },
  });

  const vehicleActions = (v: VehicleResponse): RowAction[] => {
    const id = v.vehicleId;
    // The backend refuses changes while a vehicle is on a trip.
    if (!id || v.operationalStatus === "ON_TRIP") return [];

    const save = (changes: UpdateVehicleRequest) => () =>
      saveVehicle.mutate({ id, changes });

    if (!v.active)
      return [{ label: "Activate", onClick: save({ active: true }) }];

    const actions: RowAction[] = [];
    if (v.operationalStatus !== "AVAILABLE")
      actions.push({
        label: "Set available",
        onClick: save({ operationalStatus: "AVAILABLE" }),
      });
    if (v.operationalStatus !== "UNDER_MAINTENANCE")
      actions.push({
        label: "Send to maintenance",
        onClick: save({ operationalStatus: "UNDER_MAINTENANCE" }),
      });
    actions.push({
      label: "Deactivate",
      danger: true,
      onClick: save({ active: false }),
    });
    return actions;
  };

  const current = { Vehicles: vehicles, Drivers: drivers, Agents: agents }[tab];
  const saveError = saveVehicle.error ?? saveDriver.error;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Fleet & team
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          Vehicles, drivers and delivery agents of your agency.
        </p>
      </div>

      <section className={card}>
        <div className="mb-5 inline-flex gap-1 rounded-full bg-subtle p-1">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tab === t}
              onClick={() => setTab(t)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm ${
                tab === t
                  ? "bg-surface font-semibold text-ink shadow-sm"
                  : "text-ink-2 hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {current.isLoading && <TruckLoader label="Loading…" />}
        {current.error && (
          <p className="text-sm text-bad">{current.error.message}</p>
        )}
        {saveError && (
          <p className="mb-3 rounded-xl bg-bad-bg px-4 py-2 text-sm text-bad">
            {saveError.message}
          </p>
        )}
        {current.data?.length === 0 && (
          <p className="py-8 text-center text-sm text-ink-3">
            Nothing here yet.
          </p>
        )}

        <ul className="flex flex-col gap-2">
          {tab === "Vehicles" &&
            vehicles.data?.map((v) => (
              <Row
                key={v.vehicleId}
                title={v.registrationNumber ?? "–"}
                detail={`${v.vehicleType?.replace("_", " ")} • ${formatKg(v.maxLoadKg ?? 0)} kg`}
                status={
                  v.active && v.operationalStatus
                    ? vehicleStatus[v.operationalStatus]
                    : INACTIVE
                }
                actions={vehicleActions(v)}
                isSaving={
                  saveVehicle.isPending &&
                  saveVehicle.variables.id === v.vehicleId
                }
              />
            ))}

          {tab === "Drivers" &&
            drivers.data?.map((d) => (
              <Row
                key={d.driverId}
                title={d.fullName ?? "–"}
                detail={`${d.contactNumber} • Licence ${d.licenceNumber}, expires ${formatDate(d.licenceExpiryDate ?? "")}`}
                status={d.active ? ACTIVE : INACTIVE}
                actions={[
                  {
                    label: d.active ? "Deactivate" : "Activate",
                    danger: d.active,
                    onClick: () =>
                      saveDriver.mutate({
                        id: d.driverId!,
                        changes: { active: !d.active },
                      }),
                  },
                ]}
                isSaving={
                  saveDriver.isPending && saveDriver.variables.id === d.driverId
                }
              />
            ))}

          {tab === "Agents" &&
            agents.data?.map((a) => (
              <Row
                key={a.userId}
                title={a.fullName}
                detail={`${a.employeeCode} • ${a.phone || "No phone"}`}
                status={a.accountStatus === "ACTIVE" ? ACTIVE : INACTIVE}
              />
            ))}
        </ul>
      </section>
    </div>
  );
}

export default FleetTeam;
