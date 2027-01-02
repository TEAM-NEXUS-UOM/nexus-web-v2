
import type { SapReport } from "../../types/sapReport.types";

interface SapReportDetailsProps {
    report: SapReport | null;
}

export default function SapReportDetails({ report }: SapReportDetailsProps) {
    if (!report) return null;

    const details = [
        { label: "Report ID", value: report.reportId },
        { label: "File Name", value: report.fileName },
        { label: "Report Date", value: new Date(`${report.reportDate}T00:00:00`).toLocaleDateString("en-GB") },
        { label: "Uploaded At", value: new Date(report.uploadedAt).toLocaleString() },
        { label: "Status", value: report.status.replaceAll("_", " ") },
        { label: "Total Items", value: report.items.length.toString() },
    ];

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Selected Report Details</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {details.map((detail) => (
                    <div key={detail.label}>
                        <p className="text-sm text-slate-500">{detail.label}</p>
                        <p className="mt-1 font-medium text-slate-900">{detail.value}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}
