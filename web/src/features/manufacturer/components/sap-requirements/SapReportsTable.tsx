
import type {
    SapReport,
    SapReportStatus,
} from "../../types/sapReport.types";

interface SapReportsTableProps {
    reports: SapReport[];
    getStatusStyle: (status: SapReportStatus) => string;
    onSelectReport: (report: SapReport) => void;
}

function SapReportsTable({
    reports,
    getStatusStyle,
    onSelectReport,
}: SapReportsTableProps) {
    if (reports.length === 0) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                    No SAP reports found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                    Import an SAP Excel report to get started.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-5 py-4 font-semibold">
                                SAP Report
                            </th>

                            <th className="px-5 py-4 font-semibold">
                                Report Date
                            </th>

                            <th className="px-5 py-4 font-semibold">
                                Status
                            </th>

                            <th className="px-5 py-4 text-right font-semibold">
                                Action
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {reports.map((report) => (
                            <tr
                                key={report.reportId}
                                className="transition-colors hover:bg-slate-50"
                            >
                                <td className="px-5 py-4">
                                    <p className="max-w-md truncate font-medium text-slate-800">
                                        {report.fileName || "Unnamed SAP Report"}
                                    </p>
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                                    {report.reportDate || "—"}
                                </td>

                                <td className="px-5 py-4">
                                    <span
                                        className={`
                                            inline-flex items-center rounded-md
                                            px-2.5 py-1 text-xs font-medium
                                            ${getStatusStyle(report.status)}
                                        `}
                                    >
                                        {report.status.replaceAll("_", " ")}
                                    </span>
                                </td>

                                <td className="px-5 py-4 text-right">
                                    <button
                                        type="button"
                                        onClick={() => onSelectReport(report)}
                                        className="font-semibold text-[#2858a8] transition-colors hover:text-blue-800"
                                    >
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default SapReportsTable;
