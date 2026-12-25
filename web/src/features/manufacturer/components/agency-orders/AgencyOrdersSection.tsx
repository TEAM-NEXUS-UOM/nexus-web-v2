
import type {
    AgencyOrderReportRow,
} from "../../types/agencyOrdersView.types";

import AgencyOrdersTable from "./AgencyOrdersTable";

interface AgencyOrdersSectionProps {
    reportId: string;
    reportDate: string;
    rows: AgencyOrderReportRow[];
    orderCount: number;
}

export default function AgencyOrdersSection({
    reportId,
    reportDate,
    rows,
    orderCount,
}: AgencyOrdersSectionProps) {
    const statuses = [...new Set(rows.map((row) => row.orderStatus))];

    return (
        <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-5">
                <div>
                    <h2 className="text-base font-semibold text-ink">
                        SAP Report: {reportId}
                    </h2>

                    <p className="mt-1 text-sm text-ink-3">
                        Report date: {reportDate}
                    </p>

                    <p className="mt-1 text-sm text-ink-3">
                        {orderCount} agency orders
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-xs text-ink-3">
                        Backend order status
                    </p>

                    <div className="mt-1 flex flex-wrap justify-end gap-2">
                        {statuses.map((status) => (
                            <span
                                key={status}
                                className="rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink-2"
                            >
                                {status}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <AgencyOrdersTable rows={rows} />
        </section>
    );
}
