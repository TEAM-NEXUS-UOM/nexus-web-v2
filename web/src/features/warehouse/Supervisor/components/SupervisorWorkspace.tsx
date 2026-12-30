import type { ReactNode } from "react";
import { useAuth } from "../../../../shared/components/auth/useAuth";
import AppShell from "../../../../shared/components/layout/AppShell";
import { warehouseSupervisorPortal } from "../../portal";

export function SupervisorShell({ active, title, subtitle, children }: { active: string; title: string; subtitle: string; children: ReactNode }) {
  const { user } = useAuth();
  const name = user?.fullName || "Warehouse Supervisor";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return <AppShell portal={warehouseSupervisorPortal}>
    <div className="mb-6"><h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-ink md:text-3xl">{title}</h1><p className="mt-1 max-w-3xl text-sm text-ink-2">{subtitle}</p></div>
    {active === "dashboard" && <div className="mb-5 rounded-2xl bg-navy px-6 py-5 text-white"><div className="text-sm text-white/70">{greeting},</div><div className="mt-1 font-display text-2xl font-bold">{name}</div><div className="mt-2 text-sm text-white/70">Here is your warehouse dispatch overview.</div></div>}
    {children}
  </AppShell>;
}
export function Panel({ title, description, children, className = "" }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-surface p-5 shadow-sm ${className}`}><div className="mb-4"><h2 className="font-semibold text-ink">{title}</h2>{description && <p className="mt-1 text-sm text-ink-3">{description}</p>}</div>{children}</section>;
}
export function Metric({ label, value, detail, tone = "blue" }: { label: string; value: number | string; detail: string; tone?: "blue" | "amber" | "green" | "rose" }) {
  const tones = { blue: "bg-brand-soft text-brand-ink", amber: "bg-warn-bg text-warn", green: "bg-ok-bg text-ok", rose: "bg-bad-bg text-bad" };
  return <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm"><div className={`mb-4 grid h-10 w-10 place-items-center rounded-xl text-lg ${tones[tone]}`}>▦</div><div className="text-sm text-ink-2">{label}</div><div className="mt-1 text-3xl font-bold tracking-tight text-ink">{value}</div><div className="mt-1 text-xs text-ink-3">{detail}</div></div>;
}
export function StatusPill({ status }: { status: string }) {
  const value = status.replaceAll("_", " "); const normalized = value.toLowerCase();
  const style = normalized.includes("reject") || normalized.includes("issue") || normalized.includes("cancel") ? "bg-bad-bg text-bad" : normalized.includes("deliver") || normalized.includes("complete") || normalized.includes("ready") ? "bg-ok-bg text-ok" : normalized.includes("accept") || normalized.includes("progress") || normalized.includes("picked") ? "bg-info-bg text-info" : "bg-warn-bg text-warn";
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}>{value.replace(/\b\w/g, c => c.toUpperCase())}</span>;
}
export function EmptyState({ title, detail }: { title: string; detail: string }) { return <div className="rounded-2xl border border-dashed border-line-strong bg-subtle px-5 py-8 text-center"><div className="font-semibold text-ink">{title}</div><p className="mt-1 text-sm text-ink-3">{detail}</p></div>; }
export function formatDate(value: string) { const date = new Date(value); if (Number.isNaN(date.getTime())) return value; return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date); }
export function formatTime(value: string) { const date = new Date(value); if (Number.isNaN(date.getTime())) return "—"; return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" }).format(date); }
