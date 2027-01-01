import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSupervisorDispatches } from "../../services/supervisorDataService";
import { saveLoadedQuantities } from "../../services/warehouseDataService";
import { EmptyState, formatDate, formatTime, Panel, StatusPill, SupervisorShell } from "../components/SupervisorWorkspace";

export default function PackingLoading() {
  const { dispatches: supervisorDispatches, refresh } = useSupervisorDispatches();
  const location = useLocation();
  const navigate = useNavigate();
  const initialId = (location.state as { dispatchId?: string } | null)?.dispatchId;
  const [selectedId, setSelectedId] = useState(initialId || "");
  useEffect(() => { if (!selectedId && supervisorDispatches.length) setSelectedId(supervisorDispatches[0].dispatchAllocationId); }, [selectedId, supervisorDispatches]);
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");
  const [hasError, setHasError] = useState(false);
  const selected = useMemo(() => supervisorDispatches.find((item) => item.dispatchAllocationId === selectedId) ?? supervisorDispatches[0], [selectedId, supervisorDispatches]);
  const saveQuantities = async () => {
    if (!selected) return;
    try {
      const values = Object.fromEntries(selected.items.map(item => [item.dispatchAllocationItemId, Number(quantities[item.dispatchAllocationItemId] ?? item.allocatedQty)]));
      await saveLoadedQuantities(selected.dispatchAllocationId, values);
      setFeedback("Loaded quantities saved. The warehouse order status has been updated.");
      setHasError(false);
      refresh();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to save quantities.");
      setHasError(true);
    }
  };

  return (
    <SupervisorShell active="details" title="Dispatch Details" subtitle="Check transfer information, assigned vehicle details and shipment quantities before loading.">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="min-w-[240px] flex-1"><span className="mb-1.5 block text-xs font-semibold text-slate-500">Select dispatch</span><select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setQuantities({}); setFeedback(""); }} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500">{supervisorDispatches.map((item) => <option key={item.dispatchAllocationId} value={item.dispatchAllocationId}>{item.displayId} · {item.agencyName}</option>)}</select></label>
        {selected && <StatusPill status={selected.status} />}
      </div>

      {!selected ? <EmptyState title="No dispatch selected" detail="Choose a dispatch to view its details." /> : <>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <Panel title={selected.displayId} description="Transfer and pickup information">
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div><div className="text-xs text-slate-400">Receiving agency</div><div className="mt-1 font-semibold text-slate-800">{selected.agencyName}</div></div>
              <div><div className="text-xs text-slate-400">Loading bay</div><div className="mt-1 font-semibold text-slate-800">{selected.loadingBay || "Not specified"}</div></div>
              <div><div className="text-xs text-slate-400">Pickup date</div><div className="mt-1 font-semibold text-slate-800">{formatDate(selected.scheduledAt)}</div></div>
              <div><div className="text-xs text-slate-400">Pickup time</div><div className="mt-1 font-semibold text-slate-800">{formatTime(selected.scheduledAt)}</div></div>
              <div><div className="text-xs text-slate-400">Dispatch allocation</div><div className="mt-1 font-semibold text-slate-800">{selected.dispatchAllocationId}</div></div>
              <div><div className="text-xs text-slate-400">Last updated</div><div className="mt-1 font-semibold text-slate-800">{formatDate(selected.updatedAt)}</div></div>
            </div>
            {selected.notes && <div className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><b>Manager instructions:</b> {selected.notes}</div>}
          </Panel>

          <Panel title="Vehicle & driver" description="Matching trip assignment from the shared trip records">
            {selected.trip ? <div className="space-y-4">
              <div><div className="text-xs text-slate-400">Vehicle number</div><div className="mt-1 font-semibold">{selected.vehicle?.regNo ?? "Vehicle not linked"}</div></div>
              <div><div className="text-xs text-slate-400">Vehicle type / capacity</div><div className="mt-1 font-semibold">{selected.vehicle ? `${selected.vehicle.vehicleType.replaceAll("_", " ")} · ${selected.vehicle.capacityKg.toLocaleString()} kg` : "—"}</div></div>
              <div><div className="text-xs text-slate-400">Driver name</div><div className="mt-1 font-semibold">{selected.driver?.fullName ?? "Driver not assigned"}</div></div>
              <div><div className="text-xs text-slate-400">Driver contact</div><div className="mt-1 font-semibold">{selected.driver?.phone ?? "—"}</div></div>
            </div> : <EmptyState title="No trip linked" detail="A vehicle or driver has not been linked to this allocation in the current trip records." />}
          </Panel>
        </div>

        <Panel title="Shipment items" description="Allocated quantities recorded for this dispatch." className="mt-5">
          {selected.items.length ? <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-400"><tr><th className="pb-3">Allocated item reference</th><th className="pb-3">Allocated quantity</th><th className="pb-3">Loaded quantity</th></tr></thead>
            <tbody>{selected.items.map((item) => <tr key={item.dispatchAllocationItemId} className="border-t border-slate-100"><td className="py-3 font-medium">Item reference #{item.orderItemId}</td><td className="py-3">{item.allocatedQty.toLocaleString()}</td><td className="py-3"><input aria-label={`Loaded quantity for ${item.orderItemId}`} type="number" min="0" value={quantities[item.dispatchAllocationItemId] ?? String(item.loadedQty ?? item.allocatedQty)} onChange={event => setQuantities(current => ({ ...current, [item.dispatchAllocationItemId]: event.target.value }))} className="w-28 rounded-lg border border-slate-200 px-3 py-2 text-sm" /></td></tr>)}</tbody>
          </table></div> : <EmptyState title="No allocated item rows" detail="There are no item allocations linked to this dispatch." />}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className={`text-sm ${hasError ? "text-rose-700" : "text-emerald-700"}`}>{feedback}</p><button onClick={() => void saveQuantities()} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">Save loaded quantities</button></div>
        </Panel>

        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button onClick={() => navigate("/warehouse/supervisor/picking")} className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Back to assigned dispatches</button>
          <button onClick={() => navigate("/warehouse/supervisor/vehicle", { state: { dispatchId: selected.dispatchAllocationId } })} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800">Continue to pickup monitoring →</button>
        </div>
      </>}
    </SupervisorShell>
  );
}
