import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSupervisorDispatches } from "../../services/supervisorDataService";
import { getWarehouseLocationOptions, saveWarehousePreparation } from "../../services/warehouseDataService";
import { getVehiclePasses, verifyVehiclePass, type VehiclePassStatus } from "../../services/vehiclePassApi";
import { getWarehouseIssues, reportWarehouseIssue, type WarehouseIssue } from "../../services/warehouseIssueApi";
import { EmptyState, formatDate, formatTime, Panel, StatusPill, SupervisorShell } from "../components/SupervisorWorkspace";

const checks = [
  { id: "vehicle", title: "Vehicle arrival verified", detail: "Confirm the assigned vehicle has arrived at the warehouse." },
  { id: "items", title: "Shipment item count checked", detail: "Compare the allocated item quantities with the physical items." },
  { id: "packing", title: "Packaging condition checked", detail: "Check that packages are sealed and in acceptable condition." },
  { id: "bay", title: "Loading bay ready", detail: "Confirm the assigned loading bay is clear and ready." },
];

export default function VehicleArrivalPickup() {
  const { dispatches: supervisorDispatches, refresh } = useSupervisorDispatches();
  const location = useLocation();
  const initialId = (location.state as { dispatchId?: string } | null)?.dispatchId;
  const [selectedId, setSelectedId] = useState(initialId || "");
  useEffect(() => { if (!selectedId && supervisorDispatches.length) setSelectedId(supervisorDispatches[0].dispatchAllocationId); }, [selectedId, supervisorDispatches]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [issue, setIssue] = useState("");
  const [issues, setIssues] = useState<WarehouseIssue[]>([]);
  const [saved, setSaved] = useState(false);
  const [parking, setParking] = useState("");
  const [parkingAreas, setParkingAreas] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    let active = true;
    getWarehouseLocationOptions()
      .then(options => { if (active) setParkingAreas(options.parkingAreas); })
      .catch(() => { if (active) setParkingAreas([]); });
    return () => { active = false; };
  }, []);
  const selected = useMemo(() => supervisorDispatches.find((item) => item.dispatchAllocationId === selectedId) ?? supervisorDispatches[0], [selectedId, supervisorDispatches]);
  useEffect(() => {
    let active = true;
    if (selected?.shipmentTripId) getWarehouseIssues(selected.shipmentTripId).then(rows => { if (active) setIssues(rows); }).catch(() => { if (active) setIssues([]); });
    else setIssues([]);
    return () => { active = false; };
  }, [selected?.shipmentTripId]);
  useEffect(() => {
    if (!selected) return;
    setCompleted(selected.preparation?.checks ?? []);
    setParking(selected.preparation?.parking || "");
    setSaved(Boolean(selected.preparation?.checks?.length));
  }, [selected?.dispatchAllocationId, selected?.preparation]);

  const [pass, setPass] = useState<{ tripId: string; status: VehiclePassStatus } | null>(null);
  const [checkingPass, setCheckingPass] = useState(false);
  useEffect(() => {
    let active = true;
    const tripId = selected?.shipmentTripId;
    if (tripId) getVehiclePasses().then(rows => {
      const found = rows.find(row => row.shipmentTripId === tripId);
      if (active && found) setPass({ tripId, status: found.status });
    }).catch(() => { if (active) setPass(null); });
    return () => { active = false; };
  }, [selected?.shipmentTripId]);
  const passStatus = pass && pass.tripId === selected?.shipmentTripId ? pass.status : null;
  const passVerified = passStatus === "USED";
  const checkPass = async () => {
    if (!selected) return;
    const tripId = selected.shipmentTripId;
    setCheckingPass(true);
    try {
      await verifyVehiclePass(tripId);
      setPass({ tripId, status: "USED" });
      setFeedback("");
    } catch (error) { setSaved(false); setFeedback(error instanceof Error ? error.message : "Unable to verify the vehicle pass."); }
    finally { setCheckingPass(false); }
  };

  const saveChecks = async () => {
    if (!selected) return;
    try {
      await saveWarehousePreparation({ orderId: selected.dispatchAllocationId, arrived: completed.includes("vehicle"), parking, checks: completed });
      setSaved(true); setFeedback("Preparation checks saved to the database."); refresh();
    } catch (error) { setSaved(false); setFeedback(error instanceof Error ? error.message : "Unable to save preparation checks."); }
  };
  const toggle = (id: string) => {
    setCompleted((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
    setSaved(false);
  };
  const submitIssue = async () => {
    if (!issue.trim() || !selected?.shipmentTripId) return;
    try {
      await reportWarehouseIssue(selected.shipmentTripId, issue.trim());
      setIssues(await getWarehouseIssues(selected.shipmentTripId));
      setIssue("");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to save the issue.");
      setSaved(false);
    }
  };

  return (
    <SupervisorShell active="pickup" title="Pickup Monitoring" subtitle="Record vehicle arrival checks, shipment verification and issues that need the warehouse manager's attention.">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="min-w-[230px] flex-1"><span className="mb-1.5 block text-xs font-semibold text-slate-500">Dispatch being monitored</span><select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setCompleted([]); setSaved(false); }} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500">{supervisorDispatches.map((item) => <option key={item.dispatchAllocationId} value={item.dispatchAllocationId}>{item.displayId} · {item.agencyName}</option>)}</select></label>
        {selected && <div className="text-right"><div className="text-xs text-slate-400">Pickup schedule</div><div className="mt-1 text-sm font-semibold">{formatDate(selected.scheduledAt)} · {formatTime(selected.scheduledAt)}</div></div>}
      </div>

      {!selected ? <EmptyState title="No dispatch selected" detail="Select a dispatch to start pickup monitoring." /> : <>
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Dispatch</div><div className="mt-1 font-bold">{selected.displayId}</div><div className="mt-1 text-xs text-slate-500">{selected.agencyName}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Vehicle</div><div className="mt-1 font-bold">{selected.vehicle?.regNo ?? "Not linked"}</div><div className="mt-1 text-xs text-slate-500">{selected.driver?.fullName ?? "Driver not assigned"}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Checklist progress</div><div className="mt-1 text-2xl font-bold text-blue-700">{completed.length}/{checks.length}</div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${completed.length / checks.length * 100}%` }} /></div></div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <Panel title="Pickup verification checklist" description="Complete each check after physically verifying the dispatch.">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
              <span className="text-sm font-semibold text-slate-800">Vehicle pass: {passStatus ?? "Not found"}</span>
              <button disabled={passStatus !== "ISSUED" || checkingPass} onClick={() => void checkPass()} className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">{passVerified ? "Pass verified" : checkingPass ? "Checking…" : "Verify pass"}</button>
            </div>
            <div className="space-y-3">
              {checks.map((check) => <label key={check.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${completed.includes(check.id) ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 hover:border-blue-200"}`}>
                <input type="checkbox" checked={completed.includes(check.id)} onChange={() => toggle(check.id)} className="mt-1 h-4 w-4 accent-blue-700" />
                <span className="min-w-0"><span className="block text-sm font-semibold text-slate-800">{check.title}</span><span className="mt-1 block text-xs text-slate-500">{check.detail}</span></span>
                <span className="ml-auto text-xs font-semibold text-slate-400">{completed.includes(check.id) ? "Done" : "Pending"}</span>
              </label>)}
            </div>
            <div className="mt-4"><label className="block text-xs font-semibold text-slate-500">Parking area<select value={parking} onChange={event => setParking(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm"><option value="">{parkingAreas.length ? "Choose a parking area" : "No saved parking areas available"}</option>{parkingAreas.map(area => <option key={area} value={area}>{area}</option>)}</select></label></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">Verify the vehicle pass and complete all checks before marking the pickup check as saved.</span>
              <button disabled={!passVerified || completed.length !== checks.length} onClick={() => void saveChecks()} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300">Save pickup checks</button>
            </div>
            {feedback && <div className={`mt-3 rounded-xl border px-4 py-3 text-sm font-medium ${saved ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>{feedback}</div>}
          </Panel>

          <div className="space-y-5">
            <Panel title="Report an issue" description="Record a problem for manager follow-up.">
              <textarea value={issue} onChange={(event) => setIssue(event.target.value)} rows={4} placeholder="Describe the issue..." className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500" />
              <button onClick={() => void submitIssue()} disabled={!issue.trim()} className="mt-3 w-full rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50">Submit issue</button>
              {issues.length > 0 && <div className="mt-4 space-y-2">{issues.map((item) => <div key={item.discrepancyId} className="rounded-lg bg-rose-50 p-3"><div className="text-sm text-rose-800">{item.description}</div><div className="mt-1 text-[11px] text-rose-500">{item.reportedAt}</div></div>)}</div>}
            </Panel>
            <Panel title="Dispatch timeline" description="Source timestamps from the allocation record.">
              <div className="space-y-4">
                <div className="flex gap-3"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600" /><div><div className="text-sm font-semibold">Allocation created</div><div className="text-xs text-slate-500">{formatDate(selected.createdAt)} · {formatTime(selected.createdAt)}</div></div></div>
                <div className="flex gap-3"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600" /><div><div className="text-sm font-semibold">Last allocation update</div><div className="text-xs text-slate-500">{formatDate(selected.updatedAt)} · {formatTime(selected.updatedAt)}</div></div></div>
                <div className="flex gap-3"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-slate-300" /><div><div className="text-sm font-semibold">Current dispatch status</div><div className="mt-1"><StatusPill status={selected.status} /></div></div></div>
              </div>
            </Panel>
          </div>
        </div>
      </>}
    </SupervisorShell>
  );
}
