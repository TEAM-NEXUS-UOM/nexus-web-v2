import { useEffect, useMemo, useState } from "react";
import { useSupervisorDispatches } from "../../services/supervisorDataService";
import { saveSupervisorReview } from "../../services/warehouseDataService";
import { EmptyState, formatDate, Panel, StatusPill, SupervisorShell } from "../components/SupervisorWorkspace";

const reviewChecks = [
  "Loaded quantities have been checked against the allocation.",
  "Packages are secured and ready for handover.",
  "Dispatch documents and pickup details have been reviewed.",
  "Any reported issue has been communicated to the warehouse manager.",
];

export default function DispatchReview() {
  const { dispatches: supervisorDispatches, refresh } = useSupervisorDispatches();
  const [selectedId, setSelectedId] = useState(supervisorDispatches[0]?.dispatchAllocationId || "");
  const [checked, setChecked] = useState<string[]>([]);

  const [feedback, setFeedback] = useState("");
  const selected = useMemo(() => supervisorDispatches.find((item) => item.dispatchAllocationId === selectedId) ?? supervisorDispatches[0], [selectedId, supervisorDispatches]);
  const reviewed = supervisorDispatches.filter(item => Boolean(item.supervisorReviewedAt)).map(item => item.dispatchAllocationId);
  useEffect(() => { setChecked(selected?.supervisorReviewChecks ?? []); }, [selected?.dispatchAllocationId]);
  const toggle = (item: string) => setChecked((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  const completeReview = async () => {
    if (!selected || checked.length !== reviewChecks.length) return;
    try {
      await saveSupervisorReview(selected.dispatchAllocationId, checked);
      setFeedback("Supervisor review saved successfully.");
      refresh();
    } catch (error) { setFeedback(error instanceof Error ? error.message : "Unable to save supervisor review."); }
  };

  return (
    <SupervisorShell active="completion" title="Completion & Issues" subtitle="Review dispatch readiness, confirm completion checks and keep track of items requiring manager attention.">
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Dispatches</div><div className="mt-1 text-2xl font-bold">{supervisorDispatches.length}</div><div className="text-xs text-slate-400">Allocation records</div></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Allocated item lines</div><div className="mt-1 text-2xl font-bold">{supervisorDispatches.reduce((sum, item) => sum + item.items.length, 0)}</div><div className="text-xs text-slate-400">Linked allocation rows</div></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Review completed</div><div className="mt-1 text-2xl font-bold text-emerald-700">{reviewed.length}</div><div className="text-xs text-slate-400">Saved in database</div></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-xs text-slate-500">Needs attention</div><div className="mt-1 text-2xl font-bold text-rose-700">{supervisorDispatches.filter((item) => ["REJECTED", "CANCELLED"].includes(item.status)).length}</div><div className="text-xs text-slate-400">Rejected or cancelled</div></div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <Panel title="Dispatch completion list" description="Select a dispatch to review its final checks.">
          {supervisorDispatches.length ? <div className="space-y-2">{supervisorDispatches.map((item) => <button key={item.dispatchAllocationId} onClick={() => { setSelectedId(item.dispatchAllocationId); setChecked([]); }} className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-left ${selectedId === item.dispatchAllocationId ? "border-blue-300 bg-blue-50/60" : "border-slate-200 hover:bg-slate-50"}`}>
            <span><span className="block text-sm font-semibold text-slate-800">{item.displayId} · {item.agencyName}</span><span className="mt-1 block text-xs text-slate-500">{formatDate(item.scheduledAt)} · Bay {item.loadingBay || "—"}</span></span>
            <span className="flex items-center gap-2"><StatusPill status={item.status} />{reviewed.includes(item.dispatchAllocationId) && <span className="text-xs font-semibold text-emerald-700">Reviewed</span>}</span>
          </button>)}</div> : <EmptyState title="No dispatch records" detail="Dispatch allocations will appear here." />}
        </Panel>

        <Panel title="Final dispatch review" description="Complete all checks before confirming the supervisor review.">
          {!selected ? <EmptyState title="Select a dispatch" detail="Choose a record from the completion list." /> : <>
            <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><div><div className="text-sm font-bold">{selected.displayId}</div><div className="text-xs text-slate-500">{selected.agencyName}</div></div><StatusPill status={selected.status} /></div>
            <div className="space-y-3">{reviewChecks.map((item) => <label key={item} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm hover:border-blue-200"><input type="checkbox" checked={checked.includes(item)} onChange={() => toggle(item)} className="mt-0.5 h-4 w-4 accent-blue-700" /><span className="text-slate-700">{item}</span></label>)}</div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>Review checklist</span><span className="font-semibold text-slate-700">{checked.length} of {reviewChecks.length} complete</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${checked.length / reviewChecks.length * 100}%` }} /></div>
            <button onClick={completeReview} disabled={checked.length !== reviewChecks.length || reviewed.includes(selected.dispatchAllocationId)} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300">{reviewed.includes(selected.dispatchAllocationId) ? "Review completed" : "Confirm supervisor review"}</button>
            {feedback && <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{feedback}</div>}
          </>}
        </Panel>
      </div>
    </SupervisorShell>
  );
}

