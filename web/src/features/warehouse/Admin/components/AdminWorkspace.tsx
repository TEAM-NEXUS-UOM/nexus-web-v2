import type { ReactNode } from "react";
import AppShell from "../../../../shared/components/layout/AppShell";
import { warehouseAdminPortal } from "../../portal";

export function AdminShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <AppShell portal={warehouseAdminPortal}>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-ink md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-2">{subtitle}</p>}
      </div>
      {children}
    </AppShell>
  );
}

export function Card({ title, description, children, className = "" }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-surface p-5 shadow-sm ${className}`}>
    <div className="mb-4"><h2 className="font-semibold text-ink">{title}</h2>{description && <p className="mt-1 text-sm text-ink-3">{description}</p>}</div>
    {children}
  </section>;
}

export function Metric({ label, value, note, tone = "blue" }: { label: string; value: string | number; note: string; tone?: "blue" | "green" | "amber" | "red" }) {
  const tones = { blue: "bg-brand-soft text-brand-ink", green: "bg-ok-bg text-ok", amber: "bg-warn-bg text-warn", red: "bg-bad-bg text-bad" };
  return <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
    <div className="text-sm font-medium text-ink-2">{label}</div><div className="mt-2 text-3xl font-bold tracking-tight text-ink">{value}</div>
    <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{note}</div>
  </div>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-ink-2">{label}<div className="mt-2">{children}</div></label>;
}
export const inputClass = "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-3 focus:border-brand focus:ring-2 focus:ring-brand/15";

export function ActionButton({ children, onClick, variant = "primary", disabled = false, type = "button" }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "danger"; disabled?: boolean; type?: "button" | "submit" }) {
  const styles = { primary: "bg-brand text-white hover:bg-brand-strong", secondary: "border border-line bg-surface text-ink-2 hover:bg-subtle", danger: "bg-bad-bg text-bad hover:opacity-80" };
  return <button type={type} onClick={onClick} disabled={disabled} className={`rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles[variant]}`}>{children}</button>;
}

export function StatusTag({ status }: { status: string }) {
  const s = status.toLowerCase();
  const cls = s.includes("reject") || s.includes("return") || s.includes("mismatch") ? "bg-bad-bg text-bad" : s.includes("ready") || s.includes("approved") || s.includes("issued") || s.includes("dispatched") ? "bg-ok-bg text-ok" : s.includes("schedule") || s.includes("accept") || s.includes("loaded") ? "bg-info-bg text-info" : "bg-warn-bg text-warn";
  return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{status}</span>;
}

export function SearchFilter({ search, setSearch, status, setStatus, statuses }: { search: string; setSearch: (v: string) => void; status: string; setStatus: (v: string) => void; statuses: string[] }) {
  return <div className="mb-4 grid gap-3 rounded-2xl border border-line bg-surface p-4 md:grid-cols-[1fr_220px]">
    <input className={inputClass} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order ID, agency or status..." aria-label="Search records" />
    <select className={inputClass} value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status"><option value="All">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
  </div>;
}

export function DataGrid({ headers, rows, onRowClick }: { headers: string[]; rows: (string | number | ReactNode)[][]; onRowClick?: (index: number) => void }) {
  return <div className="overflow-x-auto rounded-2xl border border-line bg-surface"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-subtle text-xs text-ink-3"><tr>{headers.map(h => <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, i) => <tr key={i} onClick={() => onRowClick?.(i)} className={`border-t border-line ${onRowClick ? "cursor-pointer hover:bg-subtle" : "hover:bg-subtle"}`}>{row.map((v, j) => <td key={j} className="whitespace-nowrap px-4 py-3.5 text-ink-2">{v}</td>)}</tr>) : <tr><td colSpan={headers.length} className="px-4 py-10 text-center text-sm text-ink-3">No matching records found.</td></tr>}</tbody></table></div>;
}
export function Feedback({ message, error = false }: { message: string; error?: boolean }) {
  return <div role="status" className={`mt-4 rounded-xl border px-4 py-3 text-sm ${error ? "border-bad/20 bg-bad-bg text-bad" : "border-ok/20 bg-ok-bg text-ok"}`}>{message}</div>;
}
