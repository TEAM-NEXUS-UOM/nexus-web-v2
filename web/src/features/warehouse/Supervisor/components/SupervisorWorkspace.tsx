import type { ReactNode } from "react";
import { useAuth } from "../../../../shared/components/auth/useAuth";
import AppShell from "../../../../shared/components/layout/AppShell";
import { warehouseSupervisorPortal } from "../../portal";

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
  const { user } = useAuth();
  const name = user?.fullName || "Warehouse Supervisor";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <AppShell portal={warehouseSupervisorPortal}>
      <div className="mb-6">
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">{title}</h1>
        <p className="mt-1 max-w-3xl text-xs text-ink-2 md:text-sm">{subtitle}</p>
      </div>
      {active === "dashboard" && (
        <div className="mb-5 rounded-[22px] bg-navy px-6 py-5 text-white">
          <div className="text-sm text-white/70">{greeting},</div>
          <div className="mt-1 font-display text-2xl font-bold">{name}</div>
          <div className="mt-2 text-sm text-white/70">Here is your warehouse dispatch overview.</div>
        </div>
      )}
      {children}
    </AppShell>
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
