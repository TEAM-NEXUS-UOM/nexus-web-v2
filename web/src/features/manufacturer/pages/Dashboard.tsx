import { useEffect, useState, type ReactNode } from "react";

import { apiRequest } from "../../../shared/services/api";
import { getSapReports } from "../services/sapReportService";
import { getRecentStockMovements } from "../services/stockMovementService";
import type { SapReport } from "../types/sapReport.types";
import type { StockMovement } from "../types/stockMovement.types";
import useManufacturerNotification from "../components/notifications/useManufacturerNotification";

// Mirrors ManufacturerStockResponse on the backend
interface StockRow {
    productId: string;
    productCode: string;
    productName: string;
    quantityOnHand: number;
    quantityReserved: number;
    quantityAvailable: number;
    minimumStockLevel: number;
    lowStock: boolean;
}

interface DashboardData {
    stock: StockRow[] | null;
    reports: SapReport[] | null;
    movements: StockMovement[] | null;
    agencies: unknown[] | null;
}

const muted = "text-slate-500 dark:text-slate-400";
const line = "border-slate-200 dark:border-[#343b48]";
const surface = "rounded-xl border border-slate-200 bg-white";
const card = `${surface} p-5`;
const critical = "text-red-600 dark:text-red-400";

const num = (value: number) => value.toLocaleString();
const text = (value: string) => value.replaceAll("_", " ");
const when = (value: string) => new Date(value).toLocaleString();
const percent = (part: number, whole: number) =>
    whole > 0 ? `${Math.round((part / whole) * 100)}%` : "—";
const sum = <T,>(rows: T[], pick: (row: T) => number) =>
    rows.reduce((total, row) => total + pick(row), 0);

function Section({ title, note, children, className = "" }: { title: string; note?: string; children: ReactNode; className?: string }) {
    return (
        <section className={`${card} ${className}`}>
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            {note && <p className={`mt-1 text-sm ${muted}`}>{note}</p>}
            <div className="mt-4">{children}</div>
        </section>
    );
}

function Metric({ label, value, note, alert }: { label: string; value: string; note?: string; alert?: boolean }) {
    return (
        <div>
            <p className={`text-sm ${muted}`}>{label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${alert ? critical : "text-ink"}`}>{value}</p>
            {note && <p className={`mt-1 text-xs ${muted}`}>{note}</p>}
        </div>
    );
}

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
    return (
        <div>
            <div className="mb-1 flex justify-between text-sm text-ink">
                <span>{label}</span>
                <span className="tabular-nums">{num(value)}</span>
            </div>
            <div className="h-2 rounded-sm bg-slate-100 dark:bg-[#343b48]">
                <div
                    className="h-full rounded-sm bg-slate-600 dark:bg-slate-300"
                    style={{ width: total > 0 ? `${(value / total) * 100}%` : 0 }}
                />
            </div>
        </div>
    );
}

// rows === null means the request failed, which is different from an empty result
function Table({ head, rows, empty }: { head: string[]; rows: ReactNode[] | null; empty: string }) {
    if (!rows || rows.length === 0) {
        return <p className={`py-4 text-sm ${muted}`}>{rows ? empty : "This data could not be loaded."}</p>;
    }
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm text-ink [&_td]:py-3 [&_td]:pr-4 [&_th]:pb-2 [&_th]:pr-4 [&_th]:font-medium">
                <thead>
                    <tr className={`border-b ${line} ${muted}`}>
                        {head.map((title) => <th key={title}>{title}</th>)}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#343b48]">{rows}</tbody>
            </table>
        </div>
    );
}

function Dashboard() {
    const { notify } = useManufacturerNotification();
    const [data, setData] = useState<DashboardData | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            const results = await Promise.allSettled([
                apiRequest<StockRow[]>("/api/manufacturer/stock"),
                getSapReports(),
                getRecentStockMovements(8),
                apiRequest<unknown[]>("/api/manufacturer/agencies"),
            ] as const);

            if (!isMounted) return;

            const [stock, reports, movements, agencies] = results;
            setData({
                stock: stock.status === "fulfilled" ? stock.value : null,
                reports: reports.status === "fulfilled" ? reports.value : null,
                movements: movements.status === "fulfilled" ? movements.value : null,
                agencies: agencies.status === "fulfilled" ? agencies.value : null,
            });

            const failed = results.find((result) => result.status === "rejected");
            if (failed) {
                console.error("Failed to load dashboard data:", failed.reason);
                notify({
                    type: "error",
                    title: "Dashboard Loading Failed",
                    message: failed.reason instanceof Error
                        ? failed.reason.message
                        : "Some dashboard data could not be loaded.",
                });
            }
        };

        void load();
        return () => {
            isMounted = false;
        };
    }, [notify, attempt]);

    if (!data) {
        return <div className={`min-h-screen p-6 text-sm ${muted}`}>Loading manufacturer dashboard...</div>;
    }

    const { stock, reports, movements, agencies } = data;
    const rows = stock ?? [];
    const allReports = reports ?? [];

    const onHand = sum(rows, (row) => row.quantityOnHand);
    const reserved = sum(rows, (row) => row.quantityReserved);
    const available = sum(rows, (row) => row.quantityAvailable);

    // Out of stock first, then the largest gap below the minimum level
    const lowStock = rows
        .filter((row) => row.lowStock)
        .sort((a, b) =>
            Number(a.quantityAvailable > 0) - Number(b.quantityAvailable > 0) ||
            (b.minimumStockLevel - b.quantityAvailable) - (a.minimumStockLevel - a.quantityAvailable));
    const outOfStock = rows.filter((row) => row.quantityAvailable <= 0).length;

    const countStatus = (status: string) => allReports.filter((report) => report.status === status).length;
    const pending = countStatus("PENDING");

    // Quantities requested in pending reports, per product
    const demand = new Map<string, { name: string; quantity: number }>();
    allReports
        .filter((report) => report.status === "PENDING")
        .flatMap((report) => report.items)
        .forEach((item) => {
            const entry = demand.get(item.productId) ?? { name: item.productName, quantity: 0 };
            entry.quantity += item.quantity;
            demand.set(item.productId, entry);
        });
    const availableById = new Map(rows.map((row) => [row.productId, row.quantityAvailable]));
    const topDemand = [...demand].sort((a, b) => b[1].quantity - a[1].quantity).slice(0, 8);

    const latestReports = [...allReports].sort((a, b) => Date.parse(b.uploadedAt) - Date.parse(a.uploadedAt));

    const movementCounts = new Map<string, number>();
    movements?.forEach((movement) =>
        movementCounts.set(movement.movementType, (movementCounts.get(movement.movementType) ?? 0) + 1));

    const show = (source: unknown, value: number) => (source ? num(value) : "—");

    return (
        <div className="min-h-screen space-y-5 p-4 text-ink sm:p-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Manufacturing Operations Control Centre</h1>
                    <p className={`mt-2 text-sm ${muted}`}>Stock, SAP reports and recent activity in one place.</p>
                </div>
                <button
                    type="button"
                    className={`rounded-md border ${line} px-4 py-2 text-sm`}
                    onClick={() => {
                        setData(null);
                        setAttempt((value) => value + 1);
                    }}
                >
                    Refresh
                </button>
            </header>

            <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                {[
                    { label: "Total agencies", value: show(agencies, agencies?.length ?? 0), note: "All registered" },
                    { label: "Active products", value: show(stock, rows.length), note: "In the catalogue" },
                    { label: "Available stock", value: show(stock, available), note: "Free to allocate" },
                    { label: "Reserved stock", value: show(stock, reserved), note: "Held for orders" },
                    { label: "Pending SAP reports", value: show(reports, pending), note: "Not yet processed" },
                    { label: "Low stock products", value: show(stock, lowStock.length), note: "Includes out of stock" },
                ].map((metric) => (
                    <div key={metric.label} className={`${surface} p-3`}>
                        <p className={`text-xs ${muted}`}>{metric.label}</p>
                        <p className="mt-1 text-xl font-bold tabular-nums">{metric.value}</p>
                        <p className={`text-xs ${muted}`}>{metric.note}</p>
                    </div>
                ))}
            </section>

            <div className="grid gap-5 xl:grid-cols-3">
                <Section title="Needs attention">
                    {(!stock || !reports) && <p className={`mb-3 text-sm ${critical}`}>Some data is unavailable. Refresh to try again.</p>}
                    <ul className="divide-y divide-slate-100 dark:divide-[#343b48]">
                        {[
                            { count: outOfStock, label: "Products out of stock", urgent: true },
                            { count: lowStock.length - outOfStock, label: "Products running low", urgent: false },
                            { count: pending, label: "SAP reports pending", urgent: false },
                        ].filter((item) => item.count > 0).map((item) => (
                            <li key={item.label} className={`flex items-baseline gap-4 py-3 ${item.urgent ? critical : "text-ink"}`}>
                                <span className="min-w-12 text-2xl font-bold tabular-nums">{num(item.count)}</span>
                                <span className="text-sm">{item.label}</span>
                            </li>
                        ))}
                    </ul>
                    {stock && reports && lowStock.length === 0 && pending === 0 && (
                        <p className={`text-sm ${muted}`}>No stock or report issues right now.</p>
                    )}
                </Section>

                <Section title="Stock analytics" note="How stock on hand is split" className="xl:col-span-2">
                    <p className="text-4xl font-bold tracking-tight tabular-nums">
                        {show(stock, onHand)}
                        <span className={`ml-2 text-sm font-normal ${muted}`}>units on hand</span>
                    </p>
                    <div className="mt-4 flex h-5 overflow-hidden rounded-sm bg-slate-100 dark:bg-[#343b48]">
                        <div className="bg-slate-700 dark:bg-slate-300" style={{ width: onHand > 0 ? `${(available / onHand) * 100}%` : 0 }} />
                        <div className="bg-slate-300 dark:bg-slate-600" style={{ width: onHand > 0 ? `${(reserved / onHand) * 100}%` : 0 }} />
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <Metric label="Available" value={show(stock, available)} note="Dark segment" />
                        <Metric label="Reserved" value={show(stock, reserved)} note="Light segment" />
                        <Metric label="Utilization" value={percent(reserved, onHand)} note="Reserved share" />
                        <Metric label="Out of stock" value={show(stock, outOfStock)} alert={outOfStock > 0} />
                    </div>
                </Section>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <Section title="SAP report analytics">
                    <div className="mb-5 grid grid-cols-2 gap-4">
                        <Metric label="Total reports" value={show(reports, allReports.length)} />
                        <Metric label="Acceptance rate" value={percent(countStatus("ACCEPTED"), allReports.length)} note="Accepted out of all reports" />
                    </div>
                    <div className="space-y-4">
                        {["PENDING", "IN_PROGRESS", "ACCEPTED", "REJECTED"].map((status) => (
                            <Bar key={status} label={text(status)} value={countStatus(status)} total={allReports.length} />
                        ))}
                    </div>
                </Section>

                <Section title="Movement types" note="Recent transactions only">
                    <div className="space-y-4">
                        {[...movementCounts].map(([type, count]) => (
                            <Bar key={type} label={text(type)} value={count} total={movements?.length ?? 0} />
                        ))}
                        {movementCounts.size === 0 && <p className={`text-sm ${muted}`}>No movement data.</p>}
                    </div>
                </Section>
            </div>

            <Section title="Low stock watchlist" note="Most urgent first">
                <div className="max-h-96 overflow-y-auto">
                    <Table
                        head={["Product", "Available", "Reserved", "Minimum level", "Status"]}
                        empty="No products are at or below their minimum level."
                        rows={stock && lowStock.map((row) => (
                            <tr key={row.productId}>
                                <td>{row.productName}<div className={`text-xs ${muted}`}>{row.productCode}</div></td>
                                <td>{num(row.quantityAvailable)}</td>
                                <td>{num(row.quantityReserved)}</td>
                                <td>{num(row.minimumStockLevel)}</td>
                                <td className={row.quantityAvailable <= 0 ? critical : ""}>
                                    {row.quantityAvailable <= 0 ? "Out of stock" : "Low stock"}
                                </td>
                            </tr>
                        ))}
                    />
                </div>
            </Section>

            <Section title="Demand in pending SAP reports" note="Highest requested quantities compared with available stock">
                <Table
                    head={["Product", "Requested", "Available", "Shortfall"]}
                    empty="No demand is waiting in pending reports."
                    rows={reports && topDemand.map(([id, item]) => {
                        const inStock = availableById.get(id);
                        const gap = inStock === undefined ? null : Math.max(item.quantity - inStock, 0);
                        return (
                            <tr key={id}>
                                <td>{item.name}</td>
                                <td>{num(item.quantity)}</td>
                                <td>{inStock === undefined ? "—" : num(inStock)}</td>
                                <td>{gap === null ? "—" : num(gap)}</td>
                            </tr>
                        );
                    })}
                />
            </Section>

            <Section title="Recent stock activity">
                <Table
                    head={["Product", "Movement", "Quantity", "Date and time"]}
                    empty="No stock movements yet."
                    rows={movements && movements.map((movement) => (
                        <tr key={movement.movementId}>
                            <td>{movement.productName}</td>
                            <td>{text(movement.movementType)}</td>
                            <td>{num(movement.quantity)}</td>
                            <td>{when(movement.createdAt)}</td>
                        </tr>
                    ))}
                />
            </Section>

            <Section title="SAP report overview" note="Latest uploads">
                <Table
                    head={["File", "Status", "Report date", "Lines / agencies", "Uploaded", "Updated"]}
                    empty="No SAP reports yet."
                    rows={reports && latestReports.slice(0, 6).map((report) => (
                        <tr key={report.reportId}>
                            <td>{report.fileName}</td>
                            <td>{text(report.status)}</td>
                            <td>{report.reportDate}</td>
                            <td>{report.items.length} / {new Set(report.items.map((item) => item.agencyId)).size}</td>
                            <td>{when(report.uploadedAt)}</td>
                            <td>{when(report.updatedAt)}</td>
                        </tr>
                    ))}
                />
            </Section>
        </div>
    );
}

export default Dashboard;