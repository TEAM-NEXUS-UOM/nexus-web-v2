import { getWarehouseSummary } from "../../services/warehouseDataService";
import { AdminShell, Card, DataGrid, Metric } from "../components/AdminWorkspace";
import { useOrders } from "./adminPageUtils";
export function ReportsPage() {
 const {orders,loading,error}=useOrders(); const summary=getWarehouseSummary(orders);
 return <AdminShell title="Reports" subtitle="Operational summary calculated from live warehouse allocation records in the backend database.">
 {loading&&<p className="mb-4 text-sm text-slate-500">Loading warehouse report data…</p>}{error&&<p className="mb-4 text-sm text-rose-700">{error}</p>}
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Total transfer orders" value={summary.total} note="Database allocations"/><Metric label="Rejected" value={summary.rejected} note="Rejected allocations" tone="red"/><Metric label="Scheduled pickups" value={summary.scheduled} note="Saved pickup schedules" tone="green"/><Metric label="Units allocated" value={orders.reduce((n,o)=>n+o.units,0)} note="Across returned allocations" tone="amber"/></div>
 <div className="mt-5 grid gap-5 xl:grid-cols-2"><Card title="Order status breakdown"><DataGrid headers={["Status","Orders"]} rows={[...new Set(orders.map(o=>o.status))].map(s=>[s,orders.filter(o=>o.status===s).length])}/></Card><Card title="Allocation summary"><DataGrid headers={["Measure","Count"]} rows={[["Allocation records",orders.length],["Allocated item lines",orders.reduce((n,o)=>n+o.lines,0)],["Allocated units",orders.reduce((n,o)=>n+o.units,0)],["Vehicle verified",orders.filter(o=>o.vehicleVerified).length]]}/></Card></div>
 </AdminShell>;
}
