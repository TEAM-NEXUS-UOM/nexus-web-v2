import { useNavigate } from "react-router-dom";
import { useSupervisorDispatches, getSupervisorSummary } from "../../services/supervisorDataService";
import { EmptyState, formatDate, formatTime, Metric, Panel, StatusPill, SupervisorShell } from "../components/SupervisorWorkspace";

export default function SupervisorDashboard() {
  const { dispatches: supervisorDispatches } = useSupervisorDispatches();
  const supervisorSummary = getSupervisorSummary(supervisorDispatches);
  const navigate = useNavigate();
  const schedule = [...supervisorDispatches].sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).slice(0, 5);
  const activity = [...supervisorDispatches].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  const priority = supervisorDispatches.filter((item) => ["PENDING", "REJECTED"].includes(item.status)).slice(0, 3);

  return (
    <SupervisorShell active="dashboard" title="Supervisor Overview" subtitle="Monitor assigned warehouse dispatches, pickup preparation and completion activity.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Assigned dispatches" value={supervisorSummary.assigned} detail="Dispatch allocation records" />
        <Metric label="In progress" value={supervisorSummary.inProgress} detail="Picked up or ready for pickup" tone="blue" />
        <Metric label="Completed" value={supervisorSummary.completed} detail="Delivered allocations" tone="green" />
        <Metric label="Issues" value={supervisorSummary.issues} detail="Rejected or cancelled allocations" tone="rose" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        <Panel title="Dispatch schedule" description="Scheduled warehouse allocations from the shared dispatch records.">
          {schedule.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-400"><tr><th className="pb-3">Order</th><th className="pb-3">Agency</th><th className="pb-3">Pickup date</th><th className="pb-3">Bay</th><th className="pb-3">Status</th></tr></thead>
                <tbody>{schedule.map((item) => <tr key={item.dispatchAllocationId} className="border-t border-slate-100">
                  <td className="py-3 font-semibold text-slate-800">{item.displayId}</td>
                  <td className="py-3">{item.agencyName}</td>
                  <td className="py-3"><div>{formatDate(item.scheduledAt)}</div><div className="text-xs text-slate-400">{formatTime(item.scheduledAt)}</div></td>
                  <td className="py-3">{item.loadingBay || "—"}</td>
                  <td className="py-3"><StatusPill status={item.status} /></td>
                </tr>)}</tbody>
              </table>
            </div>
          ) : <EmptyState title="No scheduled dispatches" detail="New dispatch allocations will appear here." />}
          <button onClick={() => navigate("/warehouse/supervisor/picking")} className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900">View all assigned dispatches →</button>
        </Panel>

        <Panel title="Priority tasks" description="Allocations that need supervisor attention.">
          <div className="space-y-3">
            {priority.length ? priority.map((item) => (
              <button key={item.dispatchAllocationId} onClick={() => navigate("/warehouse/supervisor/loading", { state: { dispatchId: item.dispatchAllocationId } })} className="flex w-full items-start gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-blue-200 hover:bg-blue-50/50">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">!</span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-800">{item.displayId} · {item.agencyName}</span><span className="mt-1 block text-xs text-slate-500">Check dispatch details and current status</span></span>
                <StatusPill status={item.status} />
              </button>
            )) : <EmptyState title="No priority tasks" detail="There are no pending or rejected dispatches." />}
          </div>
        </Panel>
      </div>

      <Panel title="Recent dispatch activity" description="Latest updates recorded against warehouse dispatch allocations." className="mt-5">
        {activity.length ? <div className="divide-y divide-slate-100">{activity.map((item) => (
          <div key={item.dispatchAllocationId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div><div className="text-sm font-semibold text-slate-800">{item.displayId} · {item.agencyName}</div><div className="mt-1 text-xs text-slate-500">Last updated {formatDate(item.updatedAt)} at {formatTime(item.updatedAt)}</div></div>
            <StatusPill status={item.status} />
          </div>
        ))}</div> : <EmptyState title="No recent activity" detail="Dispatch updates will appear here." />}
      </Panel>
    </SupervisorShell>
  );
}
