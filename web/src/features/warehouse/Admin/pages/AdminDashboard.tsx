import { useNavigate } from "react-router-dom";
import { getWarehouseSummary } from "../../services/warehouseDataService";
import { ActionButton, AdminShell, Card, DataGrid, Metric, StatusTag } from "../components/AdminWorkspace";
import { useOrders, dateLabel } from "./adminPageUtils";
import { useAuth } from "../../../../shared/components/auth/useAuth";

export function AdminDashboard() {
  const { user } = useAuth(); const name = user?.fullName || "Warehouse Admin"; const hour = new Date().getHours(); const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const { orders, loading, error } = useOrders(); const navigate = useNavigate(); const summary = getWarehouseSummary(orders); const recent = orders.slice(0, 5);
  return <AdminShell title="Overview" subtitle="Monitor Order requests, pickup schedules and warehouse dispatch activity.">
    <div className="mb-6 text-lg font-semibold text-ink">{greeting}, {" "}<span className="text-blue-700">{name}</span></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Order requests" value={summary.total} note={`${summary.toReview} need review`} /><Metric label="Waiting for agency" value={summary.pending} note="Pending orders" tone="amber"/><Metric label="Pickups scheduled" value={summary.scheduled} note="Scheduled / rescheduled" tone="green"/><Metric label="Vehicles verified" value={orders.filter(o=>o.vehicleVerified).length} note="Verified against agency trip details"/></div>
    <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]"><Card title="Recent order requests" description="Select an order to open its request details."><DataGrid headers={["Order ID","Agency","Pickup date","Status","Action"]} rows={recent.map(o=>[o.id,o.agency,dateLabel(o.pickup),<StatusTag status={o.status}/>,<button className="font-bold text-blue-700 hover:underline" onClick={()=>navigate("/warehouse/admin/orders",{state:{orderId:o.id}})}>View details</button>])}/><div className="mt-4 flex justify-end"><ActionButton onClick={()=>navigate("/warehouse/admin/orders")}>View all requests</ActionButton></div></Card>
      <Card title="Order status summary" description="Status groups are counted separately."><div className="space-y-4">{[["Pending orders",summary.pending,"bg-amber-500"],["Rejected orders",summary.rejected,"bg-rose-500"],["Orders to review",summary.toReview,"bg-blue-600"]].map(([label,value,color])=><div key={String(label)}><div className="mb-1 flex justify-between text-sm"><span className="text-slate-600">{label}</span><b>{value}</b></div><div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${color}`} style={{width:`${summary.total ? Math.min(100,Number(value)/summary.total*100) : 0}%`}}/></div></div>)}</div><div className="mt-5 rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-800">An order appears in only the status group recorded for it. Orders to review are counted only after an explicit review action.</div></Card></div>
    {loading && <p className="mt-4 text-sm text-slate-500">Loading live warehouse allocations…</p>}{error && <p className="mt-4 text-sm text-rose-700">{error}</p>}
    <Card title="Live dispatch status" className="mt-5"><p className="text-sm text-slate-600">This overview is calculated from allocations returned by the authenticated warehouse API. Recent action history is not fabricated or stored in browser memory.</p></Card>
  </AdminShell>;
}
