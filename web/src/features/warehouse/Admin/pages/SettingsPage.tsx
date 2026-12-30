import { AdminShell, Card, Metric } from "../components/AdminWorkspace";
import { useOrders, useSupervisors } from "./adminPageUtils";
export function SettingsPage() {
 const {orders,loading,error}=useOrders(); const users=useSupervisors(); const agencies=new Set(orders.map(o=>o.agencyId));
 return <AdminShell title="Settings" subtitle="View warehouse resources linked to the signed-in warehouse account.">
 {loading&&<p className="mb-4 text-sm text-slate-500">Loading warehouse resources…</p>}{error&&<p className="mb-4 text-sm text-rose-700">{error}</p>}
 <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"><Metric label="Warehouse supervisors" value={users.length} note="Active warehouse supervisor assignments"/><Metric label="Agencies" value={agencies.size} note="Agencies with warehouse allocations"/><Metric label="Allocations" value={orders.length} note="Current warehouse allocation records"/></div>
 <Card title="Data source" className="mt-5"><p className="text-sm leading-6 text-slate-600">Warehouse allocations and supervisor assignments are loaded from authenticated Spring Boot API endpoints. Vehicle and driver master records remain owned by the Agency module and are not duplicated in Warehouse settings.</p></Card>
 </AdminShell>;
}
