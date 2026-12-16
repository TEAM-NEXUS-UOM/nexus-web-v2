import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../shared/components/auth/useAuth";

export const adminNav = [
  { label: "Overview", path: "/warehouse/admin/dashboard" },
  { label: "Order requests", path: "/warehouse/admin/orders" },
  { label: "Correction queue", path: "/warehouse/admin/corrections" },
  { label: "Pickup schedule", path: "/warehouse/admin/pickups" },
  { label: "Vehicle verification", path: "/warehouse/admin/verification" },
  { label: "Vehicle passes", path: "/warehouse/admin/passes" },
  { label: "Warehouse preparation", path: "/warehouse/admin/preparation" },
  { label: "Loading & quantity check", path: "/warehouse/admin/loading" },
  { label: "Dispatch review", path: "/warehouse/admin/review" },
  { label: "Dispatch records", path: "/warehouse/admin/records" },
  { label: "Reports", path: "/warehouse/admin/reports" },
  { label: "Settings", path: "/warehouse/admin/settings" },
];
export function AdminShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return <div className="min-h-screen bg-[#f6f9fc] text-[#1a2640] md:flex">
    <aside className="w-full shrink-0 bg-[#091738] text-white md:min-h-screen md:w-[232px]">
      <div className="border-b border-white/10 px-7 py-6"><div className="text-2xl font-extrabold tracking-wide">NEXUS</div><div className="mt-1 text-[10px] font-semibold tracking-[.18em] text-[#9ebded]">WAREHOUSE CONTROL</div></div>
      <nav className="flex flex-wrap gap-1 p-3 md:flex-col">{adminNav.map(item => <NavLink key={item.path} to={item.path} className={({isActive}) => `rounded-lg px-4 py-3 text-[13px] font-semibold transition ${isActive ? "bg-[#1f61d1] text-white" : "text-[#ccdbf5] hover:bg-white/10"}`}>{item.label}</NavLink>)}</nav>
       
    </aside>
    <main className="min-w-0 flex-1">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-5 md:px-8"><div><div className="text-[10px] font-bold tracking-[.16em] text-blue-700">WAREHOUSE OPERATIONS</div><div className="mt-1 text-xl font-bold">Warehouse Admin</div></div><div className="flex items-center gap-3"><div className="text-right"><div className="text-sm font-semibold">{user?.fullName ?? "Warehouse Admin"}</div><div className="text-xs text-slate-500">{user?.email ?? ""}</div></div><button onClick={() => { logout(); navigate("/signin", { replace: true }); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Sign out</button></div></header>
      <div className="px-5 py-7 md:px-8 md:py-8"><div className="mb-6"><h1 className="text-2xl font-bold tracking-tight">{title}</h1>{subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}</div>{children}</div>
    </main>
  </div>;
}
export function Card({ title, description, children, className = "" }: { title: string; description?: string; children: ReactNode; className?: string }) { return <section className={`rounded-[14px] border border-[#e1e8f1] bg-white p-5 shadow-[0_2px_10px_rgba(20,40,80,.04)] ${className}`}><div className="mb-4"><h2 className="font-bold text-[#1a2640]">{title}</h2>{description && <p className="mt-1 text-xs text-slate-500">{description}</p>}</div>{children}</section>; }
export function Metric({ label, value, note, tone = "blue" }: { label: string; value: string | number; note: string; tone?: "blue" | "green" | "amber" | "red" }) { const tones={blue:"bg-blue-50 text-blue-700",green:"bg-emerald-50 text-emerald-700",amber:"bg-amber-50 text-amber-700",red:"bg-rose-50 text-rose-700"}; return <div className="rounded-xl border border-[#e1e8f1] bg-white p-5 shadow-sm"><div className="text-xs font-semibold text-slate-500">{label}</div><div className="mt-3 text-3xl font-bold tracking-tight text-[#1a2640]">{value}</div><div className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[tone]}`}>{note}</div></div>; }
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-xs font-semibold text-slate-600">{label}<div className="mt-2">{children}</div></label>; }
export const inputClass = "w-full rounded-lg border border-[#dce4ef] bg-white px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
export function ActionButton({ children, onClick, variant = "primary", disabled = false, type = "button" }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "danger"; disabled?: boolean; type?: "button" | "submit" }) { const styles={primary:"bg-[#1f61d1] text-white hover:bg-blue-700",secondary:"border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",danger:"bg-rose-50 text-rose-700 hover:bg-rose-100"}; return <button type={type} onClick={onClick} disabled={disabled} className={`rounded-lg px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]}`}>{children}</button>; }
export function StatusTag({ status }: { status: string }) { const s=status.toLowerCase(); const cls=s.includes("reject")||s.includes("return")||s.includes("mismatch")?"bg-rose-50 text-rose-700":s.includes("ready")||s.includes("approved")||s.includes("issued")||s.includes("dispatched")?"bg-emerald-50 text-emerald-700":s.includes("schedule")||s.includes("accept")||s.includes("loaded")?"bg-blue-50 text-blue-700":"bg-amber-50 text-amber-700"; return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${cls}`}>{status}</span>; }
export function SearchFilter({ search, setSearch, status, setStatus, statuses }: { search: string; setSearch: (v:string)=>void; status: string; setStatus:(v:string)=>void; statuses: string[] }) { return <div className="mb-4 grid gap-3 rounded-xl border border-[#e1e8f1] bg-white p-4 md:grid-cols-[1fr_220px]"><input className={inputClass} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search order ID, agency or status..." aria-label="Search records"/><select className={inputClass} value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter by status"><option value="All">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></div>; }
export function DataGrid({ headers, rows, onRowClick }: { headers: string[]; rows: (string | number | ReactNode)[][]; onRowClick?: (index:number)=>void }) { return <div className="overflow-x-auto rounded-xl border border-[#e1e8f1] bg-white"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-[#f4f7fb] text-[11px] uppercase tracking-wide text-slate-500"><tr>{headers.map(h=><th key={h} className="whitespace-nowrap px-4 py-3 font-bold">{h}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row,i)=><tr key={i} onClick={()=>onRowClick?.(i)} className={`border-t border-slate-100 ${onRowClick?"cursor-pointer hover:bg-blue-50/50":"hover:bg-slate-50"}`}>{row.map((v,j)=><td key={j} className="whitespace-nowrap px-4 py-3.5 text-slate-700">{v}</td>)}</tr>) : <tr><td colSpan={headers.length} className="px-4 py-10 text-center text-sm text-slate-400">No matching records found.</td></tr>}</tbody></table></div>; }
export function Feedback({ message, error = false }: { message: string; error?: boolean }) { return <div role="status" className={`mt-4 rounded-lg border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{message}</div>; }
