import type React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../shared/components/auth/useAuth";
import { warehouseOrders, warehouseStock } from "../Shared/WarehouseMockData";
export type WarehouseRole = "admin" | "supervisor";
export const adminNav = [["Dashboard", "/warehouse/admin/dashboard"], ["Incoming / Receive", "/warehouse/admin/incoming"], ["Inventory", "/warehouse/admin/inventory"], ["Dispatch to Agency", "/warehouse/admin/dispatch"], ["Agency Orders", "/warehouse/admin/orders"], ["Pickup Scheduling", "/warehouse/admin/pickups"]];
export const supervisorNav = [["Dashboard", "/warehouse/supervisor/dashboard"], ["Stock Picking", "/warehouse/supervisor/picking"], ["Packing & Loading", "/warehouse/supervisor/loading"], ["Vehicle Arrival & Pickup", "/warehouse/supervisor/vehicle"], ["Dispatch Review", "/warehouse/supervisor/review"]];
export const sampleOrders = warehouseOrders;
export const sampleStock = warehouseStock;
export function WarehouseShell({ role, nav, title, subtitle, children }: {
  role: WarehouseRole;
  nav: string[][];
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/signin", { replace: true });
  };

  const roleName = role === "admin" ? "Admin" : "Supervisor";
  const displayTitle = title === "Dashboard"
    ? `Welcome, ${user?.fullName || `Warehouse ${roleName}`}!`
    : title;

 
  return <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
           <aside className="w-full bg-slate-900 text-white md:min-h-screen md:w-64 md:flex-shrink-0">
             <div className="border-b border-slate-700 px-6 py-6">
                <div className="text-xl font-black tracking-wide">NEXUS<span className="text-cyan-400">FLOW</span>
                </div>
                <div className="mt-1 text-xs text-slate-400">Warehouse {roleName} Workspace</div>
             </div>
             <nav className="flex flex-wrap gap-1 p-3 md:flex-col">{nav.map(([label,path])=><NavLink key={path} to={path} className={({isActive})=>`rounded-lg px-3 py-2.5 text-sm ${isActive?"bg-cyan-600 text-white":"text-slate-300 hover:bg-slate-800"}`}>{label}</NavLink>)}</nav>
           </aside>
        <main className="min-w-0 flex-1">
            <header className="border-b bg-white px-5 py-4 md:px-8 flex items-center justify-between gap-4">
    <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-cyan-700">
            Warehouse Operations
        </div>

        <h1 className="text-xl font-bold">{displayTitle}</h1>
    </div>

    <button
        type="button"
        onClick={handleLogout}
        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
    >
        Logout
    </button>
</header>

                <div className="px-5 py-6 md:px-8">
                    <p className="mb-5 text-sm text-slate-500">{subtitle}</p>{children}
                </div>
        </main>
        </div>;
}
export function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
     return <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="text-sm text-slate-500">{label}</div>
        <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
        <div className="mt-1 text-xs text-slate-500">{detail}</div>
    </div>; }
export function DataTable({ headers, rows }: { headers: string[]; rows: (string|number)[][] }) { 
    return <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
                <tr>{headers.map(h=><th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
                {rows.length?rows.map((row,i)=><tr key={i} className="border-t hover:bg-slate-50">{row.map((v,j)=><td key={j} className="whitespace-nowrap px-4 py-3">{v}</td>)}</tr>):<tr>
                    <td colSpan={headers.length} className="px-4 py-5 text-center text-slate-500">No records available.</td>
                    </tr>}
            </tbody>
        </table>
    </div>; }
export function Checklist({ title, items, buttonText }: { title: string; items: string[]; buttonText: string }) { 
    return(
     <section className="mt-5 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">{title}</h2>
        <div className="mt-3 space-y-3">{items.map(item=><label key={item} className="flex items-center gap-3 rounded-lg border p-3 text-sm"><input type="checkbox" className="h-4 w-4"/>{item}</label>)}
        </div>
        <button type="button" onClick={()=>window.alert(`${buttonText} (demo action)`)} className="mt-4 rounded-lg bg-cyan-700 px-4 py-2 text-white">{buttonText}
        </button>
    </section>); }
