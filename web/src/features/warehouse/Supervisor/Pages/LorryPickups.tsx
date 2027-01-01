import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { confirmPickup, getLorries } from "../../services/lorryPickupApi";
import { verifyVehiclePass } from "../../services/vehiclePassApi";
import type { WarehouseShipmentTripResponse } from "../../../../api/types";
import TruckLoader from "../../../../shared/components/TruckLoader";
import Avatar from "../../../../shared/components/avatar/Avatar";
import {
  card,
  cardTitle,
  emptyBox,
  errorBox,
  errorText,
  outlineBtn,
  pill,
  primaryBtn,
  successBox,
} from "../../../../shared/components/ui/styles";
import { SupervisorShell } from "../components/SupervisorWorkspace";

const LORRIES_KEY = ["warehouse", "lorries"];

const VEHICLE_TYPE_LABEL: Record<
  NonNullable<WarehouseShipmentTripResponse["vehicleType"]>,
  string
> = {
  LORRY: "Lorry",
  TRUCK: "Truck",
  VAN: "Van",
  THREE_WHEELER: "Three-wheeler",
  MOTORBIKE: "Motorbike",
};

const formatDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Not set";

function LorryCard({
  lorry,
  action,
}: {
  lorry: WarehouseShipmentTripResponse;
  action?: ReactNode;
}) {
  const facts = [
    {
      title: "Vehicle",
      value: `${lorry.vehicleRegistrationNumber ?? "–"}${
        lorry.vehicleType ? ` • ${VEHICLE_TYPE_LABEL[lorry.vehicleType]}` : ""
      }`,
    },
    {
      title: "Driver",
      value: `${lorry.driverName ?? "–"} • ${lorry.driverLicenceNumber ?? "–"}`,
    },
    { title: "Agent", value: lorry.agentName ?? "Not assigned" },
    { title: "Loading bay", value: lorry.loadingBay ?? "–" },
    { title: "Expected", value: formatDateTime(lorry.expectedPickupAt) },
  ];

  return (
    <article className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <Avatar
            name={lorry.driverName ?? "Driver"}
            seed={lorry.driverLicenceNumber ?? lorry.shipmentTripId}
            size="md"
          />
          <div>
            <p className="text-sm font-semibold text-ink">
              {lorry.agencyName ?? "Agency"}
            </p>
            <p className="text-xs text-ink-3">Driver {lorry.driverName ?? "–"}</p>
          </div>
        </div>
        {action}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
        {facts.map((f) => (
          <div key={f.title}>
            <dt className="text-[11px] text-ink-3">{f.title}</dt>
            <dd className="text-sm text-ink">{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(lorry.items ?? []).map((item) => (
          <span key={item.allocationItemId} className={`${pill} bg-subtle text-ink-2`}>
            {item.productName} × {item.loadedQty ?? item.allocatedQty}
          </span>
        ))}
      </div>
    </article>
  );
}

/** Supervisor: see lorries coming to collect stock and confirm when they leave loaded. */
function LorryPickups() {
  const queryClient = useQueryClient();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [verifiedTripIds, setVerifiedTripIds] = useState<string[]>([]);

  const coming = useQuery({
    queryKey: [...LORRIES_KEY, "SCHEDULED"],
    queryFn: () => getLorries("SCHEDULED"),
  });
  const left = useQuery({
    queryKey: [...LORRIES_KEY, "IN_TRANSIT"],
    queryFn: () => getLorries("IN_TRANSIT"),
  });

  const checkPass = useMutation({
    mutationFn: (lorry: WarehouseShipmentTripResponse) =>
      verifyVehiclePass(lorry.shipmentTripId ?? ""),
    onSuccess: (_pass, lorry) => {
      const id = lorry.shipmentTripId ?? "";
      setVerifiedTripIds((current) => current.includes(id) ? current : [...current, id]);
      setDone(`Vehicle pass checked for ${lorry.vehicleRegistrationNumber ?? "this lorry"}. You can now confirm pickup.`);
    },
  });

  const pickup = useMutation({
    mutationFn: (lorry: WarehouseShipmentTripResponse) =>
      confirmPickup(lorry.shipmentTripId ?? ""),
    onSuccess: (_response, lorry) => {
      setDone(
        `${lorry.vehicleRegistrationNumber ?? "The lorry"} is loaded and on its way to ${lorry.agencyName ?? "the agency"}.`,
      );
      setConfirmingId(null);
      queryClient.invalidateQueries({ queryKey: LORRIES_KEY });
    },
  });

  const comingList = coming.data ?? [];
  const leftList = left.data ?? [];

  return (
    <SupervisorShell
      active="lorries"
      title="Lorry pickups"
      subtitle="Lorries sent by agencies to collect their stock. Confirm when a lorry is loaded and leaves."
    >
      <div className="flex flex-col gap-4 md:gap-5">
        {done && (
          <p role="status" className={successBox}>
            {done}
          </p>
        )}
        {checkPass.isError && (
          <p role="alert" className={errorBox}>
            {errorText(checkPass.error, "Could not verify the vehicle pass.")}
          </p>
        )}
        {pickup.isError && (
          <p role="alert" className={errorBox}>
            {errorText(pickup.error, "Could not confirm the pickup.")}
          </p>
        )}

        <section className={card}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className={cardTitle}>Coming to collect</h2>
            <span className={`${pill} bg-warn-bg text-warn`}>
              {comingList.length} expected
            </span>
          </div>

          {coming.isLoading && <TruckLoader size="sm" label="Loading lorries…" />}
          {coming.isError && (
            <p className={errorBox}>
              {errorText(coming.error, "Could not load lorries.")}
            </p>
          )}
          {!coming.isLoading && !coming.isError && comingList.length === 0 && (
            <p className={emptyBox}>
              No lorries are expected. They appear here when an agency sends one.
            </p>
          )}

          <div className="flex flex-col gap-3">
            {comingList.map((lorry) => {
              const id = lorry.shipmentTripId ?? "";
              const confirming = confirmingId === id;
              return (
                <LorryCard
                  key={id}
                  lorry={lorry}
                  action={
                    <span className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className={outlineBtn}
                        disabled={checkPass.isPending || verifiedTripIds.includes(id)}
                        onClick={() => {
                          setDone(null);
                          checkPass.mutate(lorry);
                        }}
                      >
                        {verifiedTripIds.includes(id) ? "Pass checked" : checkPass.isPending ? "Checking…" : "Check pass"}
                      </button>
                      {verifiedTripIds.includes(id) && (confirming ? (
                        <>
                          <span className="text-xs text-ink-2">Everything loaded?</span>
                          <button type="button" className={outlineBtn} onClick={() => setConfirmingId(null)}>Cancel</button>
                          <button type="button" className={primaryBtn} disabled={pickup.isPending} onClick={() => pickup.mutate(lorry)}>
                            {pickup.isPending ? "Saving…" : "Yes, confirm"}
                          </button>
                        </>
                      ) : (
                        <button type="button" className={primaryBtn} onClick={() => { setDone(null); setConfirmingId(id); }}>
                          Confirm pickup
                        </button>
                      ))}
                    </span>
                  }
                />
              );
            })}
          </div>
        </section>

        <section className={card}>
          <h2 className={`${cardTitle} mb-4`}>On the way to agencies</h2>
          {left.isLoading && <TruckLoader size="sm" label="Loading…" />}
          {!left.isLoading && leftList.length === 0 && (
            <p className={emptyBox}>No lorries have left yet.</p>
          )}
          <div className="flex flex-col gap-3">
            {leftList.map((lorry) => (
              <LorryCard
                key={lorry.shipmentTripId}
                lorry={lorry}
                action={<span className={`${pill} bg-info-bg text-info`}>In transit</span>}
              />
            ))}
          </div>
        </section>
      </div>
    </SupervisorShell>
  );
}

export default LorryPickups;
