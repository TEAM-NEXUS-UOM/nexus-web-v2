import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSupervisorDispatches } from "../../services/supervisorDataService";
import { EmptyState, formatDate, formatTime, StatusPill, SupervisorShell } from "../components/SupervisorWorkspace";

export default function StockPicking() {
  const { dispatches: supervisorDispatches } = useSupervisorDispatches();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const navigate = useNavigate();
  const rows = useMemo(() => supervisorDispatches.filter((item) => {
    const matchesQuery = `${item.displayId} ${item.agencyName} ${item.loadingBay}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (status === "ALL" || item.status === status);
  }), [query, status, supervisorDispatches]);

  return (
    <SupervisorShell active="assigned" title="Assigned Dispatches" subtitle="Review warehouse transfers assigned for preparation and pickup. Select a dispatch to view its complete details.">
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(220px,1fr)_190px]">
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-500">Search dispatches</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order, agency or loading bay" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
        <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-500">Dispatch status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"><option value="ALL">All statuses</option>{[...new Set(supervisorDispatches.map((item) => item.status))].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Dispatch list</h2><p className="mt-1 text-xs text-slate-500">{rows.length} matching records</p></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{supervisorDispatches.length} total</span></div>
        {rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr><th className="px-5 py-3">Order</th><th className="px-4 py-3">Agency</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Units</th><th className="px-4 py-3">Pickup schedule</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
          <tbody>{rows.map((item) => <tr key={item.dispatchAllocationId} className="border-t border-slate-100 hover:bg-slate-50/70">
            <td className="px-5 py-4 font-semibold text-slate-800">{item.displayId}</td><td className="px-4 py-4">{item.agencyName}</td><td className="px-4 py-4">{item.items.length}</td><td className="px-4 py-4">{item.totalUnits.toLocaleString()}</td><td className="px-4 py-4"><div>{formatDate(item.scheduledAt)}</div><div className="text-xs text-slate-400">{formatTime(item.scheduledAt)}</div></td><td className="px-4 py-4"><StatusPill status={item.status} /></td><td className="px-5 py-4 text-right"><button onClick={() => navigate("/warehouse/supervisor/loading", { state: { dispatchId: item.dispatchAllocationId } })} className="font-semibold text-blue-700 hover:underline">View details</button></td>
          </tr>)}</tbody>
        </table></div> : <div className="p-5"><EmptyState title="No matching dispatches" detail="Try changing the search term or status filter." /></div>}
      </div>
    </SupervisorShell>
  );
}
