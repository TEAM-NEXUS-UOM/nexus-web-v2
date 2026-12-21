import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../shared/components/auth/useAuth";

export const supervisorNav = [
  { label: "Overview", path: "/warehouse/supervisor/dashboard", key: "dashboard" },
  { label: "Assigned Dispatches", path: "/warehouse/supervisor/picking", key: "assigned" },
  { label: "Dispatch Details", path: "/warehouse/supervisor/loading", key: "details" },
  { label: "Pickup Monitoring", path: "/warehouse/supervisor/vehicle", key: "pickup" },
  { label: "Completion & Issues", path: "/warehouse/supervisor/review", key: "completion" },
];

export function SupervisorShell({
  active,
  title,
  subtitle,
  children,
}: {
  active: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const name = user?.fullName || "Warehouse Supervisor";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 md:flex">
      <aside className="w-full shrink-0 bg-[#101b35] text-white md:min-h-screen md:w-[248px]">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-lg font-bold">N</div>
          <div>
            <div className="text-lg font-extrabold tracking-[0.16em]">NEXUS</div>
            <div className="text-[11px] text-slate-400">WAREHOUSE OPERATIONS</div>
          </div>
        </div>
        <div className="px-5 pb-2 pt-6 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Supervisor workspace</div>
        <nav className="flex flex-wrap gap-1 px-3 pb-5 md:flex-col">
          {supervisorNav.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              className={() =>
                `rounded-xl px-4 py-3 text-sm font-medium transition ${active === item.key ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-700">Warehouse / Supervisor</div>
            <h1 className="mt-1 text-xl font-bold text-slate-900">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">{name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div>
            <div>
              <div className="text-sm font-semibold text-slate-800">{name}</div>
              <div className="text-xs text-slate-500">Warehouse Supervisor</div>
            </div>
            <button onClick={() => { logout(); navigate("/signin", { replace: true }); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Sign out</button>
          </div>
        </header>
        <div className="px-5 py-6 md:px-8 md:py-8">
          <p className="mb-6 max-w-3xl text-sm text-slate-500">{subtitle}</p>
          {active === "dashboard" && (
            <div className="mb-5 rounded-2xl bg-gradient-to-r from-[#142c58] to-[#2457a8] px-6 py-5 text-white shadow-sm">
              <div className="text-sm text-blue-100">{greeting},</div>
              <div className="mt-1 text-2xl font-bold">{name}</div>
              <div className="mt-2 text-sm text-blue-100">Here is your warehouse dispatch overview.</div>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}

export function Panel({ title, description, children, className = "" }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function Metric({ label, value, detail, tone = "blue" }: { label: string; value: number | string; detail: string; tone?: "blue" | "amber" | "green" | "rose" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-4 grid h-10 w-10 place-items-center rounded-xl text-lg ${tones[tone]}`}>▦</div>
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{detail}</div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const value = status.replaceAll("_", " ");
  const normalized = value.toLowerCase();
  const style = normalized.includes("reject") || normalized.includes("issue") || normalized.includes("cancel")
    ? "bg-rose-50 text-rose-700"
    : normalized.includes("deliver") || normalized.includes("complete") || normalized.includes("ready")
      ? "bg-emerald-50 text-emerald-700"
      : normalized.includes("accept") || normalized.includes("progress") || normalized.includes("picked")
        ? "bg-blue-50 text-blue-700"
        : "bg-amber-50 text-amber-700";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{value.replace(/\b\w/g, (c) => c.toUpperCase())}</span>;
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center"><div className="font-semibold text-slate-700">{title}</div><p className="mt-1 text-sm text-slate-500">{detail}</p></div>;
}

export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}
export function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(date);
}
