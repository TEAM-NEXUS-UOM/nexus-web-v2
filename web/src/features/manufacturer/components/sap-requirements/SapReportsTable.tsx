import type { SapReport } from "../../types/sapReport.types";

interface SapReportsTableProps {
    reports: SapReport[];
    generatedReportIds: ReadonlySet<string>;
    onViewDetails: (report: SapReport) => void;
}

export default function SapReportsTable({ reports, generatedReportIds, onViewDetails }: SapReportsTableProps) {
    return (
        <section className="rounded-xl border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold text-ink">Uploaded reports</h2>

            {reports.length === 0 ? (
                <p className="mt-3 text-sm text-ink-3">No SAP reports yet. Upload an Excel file to get started.</p>
            ) : (
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm [&_td]:py-3 [&_td]:pr-4 [&_th]:pb-2 [&_th]:pr-4 [&_th]:font-medium">
                        <thead className="border-b border-line text-ink-3">
                            <tr>
                                <th>File</th>
                                <th>Report date</th>
                                <th>Lines</th>
                                <th>Status</th>
                                <th>Agency orders</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line text-ink-2">
                            {reports.map((report) => {
                                const hasOrders = generatedReportIds.has(report.reportId);

                                return (
                                    <tr key={report.reportId}>
                                        <td className="max-w-xs truncate font-medium text-ink">{report.fileName || "Unnamed SAP report"}</td>
                                        <td className="whitespace-nowrap">{report.reportDate || "—"}</td>
                                        <td>{report.items.length}</td>
                                        <td>{report.status.replaceAll("_", " ")}</td>
                                        <td>{hasOrders ? "Generated" : "Not generated"}</td>
                                        <td className="text-right">
                                            <button type="button" onClick={() => onViewDetails(report)} className="font-semibold text-brand hover:underline">
                                                {hasOrders ? "View orders" : "Review"}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}