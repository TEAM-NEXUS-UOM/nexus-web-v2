
import { useMemo } from "react";

import type {
    AgencyOrderReportRow,
} from "../../types/agencyOrdersView.types";

interface AgencyOrdersTableProps {
    rows: AgencyOrderReportRow[];
}

interface AgencyGroup {
    agencyId: string;
    agencyName: string;
    rows: AgencyOrderReportRow[];
}

export default function AgencyOrdersTable({
    rows,
}: AgencyOrdersTableProps) {
    const agencyGroups = useMemo<AgencyGroup[]>(() => {
        const groups = new Map<string, AgencyGroup>();

        for (const row of rows) {
            const existingGroup = groups.get(row.agencyId);

            if (existingGroup) {
                existingGroup.rows.push(row);
            } else {
                groups.set(row.agencyId, {
                    agencyId: row.agencyId,
                    agencyName: row.agencyName,
                    rows: [row],
                });
            }
        }

        return Array.from(groups.values()).sort((a, b) =>
            a.agencyName.localeCompare(b.agencyName),
        );
    }, [rows]);

    if (rows.length === 0) {
        return (
            <div className="px-5 py-8 text-center text-sm text-ink-3">
                No order items found for this SAP Report.
            </div>
        );
    }

    return (
        <div className="space-y-5 p-5">
            {agencyGroups.map((agency) => {
                const orderCount = new Set(
                    agency.rows.map((row) => row.orderId),
                ).size;

                return (
                    <section
                        key={agency.agencyId}
                        className="overflow-hidden rounded-xl border border-line bg-surface"
                    >
                        <div className="flex flex-col justify-between gap-3 border-b border-line bg-subtle px-5 py-4 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-base font-semibold text-ink">
                                    {agency.agencyName}
                                </h3>

                                <p className="mt-1 text-xs text-ink-3">
                                    Agency ID: {agency.agencyId}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-4 text-xs text-ink-2">
                                <span>
                                    Orders:{" "}
                                    <strong className="text-ink">
                                        {orderCount}
                                    </strong>
                                </span>

                                <span>
                                    Products:{" "}
                                    <strong className="text-ink">
                                        {agency.rows.length}
                                    </strong>
                                </span>
                            </div>
                        </div>

                        <div className="w-full overflow-x-auto">
                            <table className="w-full min-w-[700px] text-left text-sm">
                                <thead className="border-b border-line bg-surface">
                                    <tr>
                                        <th className="px-5 py-3 font-medium text-ink-2">
                                            Order ID
                                        </th>

                                        <th className="px-5 py-3 font-medium text-ink-2">
                                            Product
                                        </th>

                                        <th className="px-5 py-3 text-right font-medium text-ink-2">
                                            Requested Quantity
                                        </th>

                                        <th className="px-5 py-3 font-medium text-ink-2">
                                            Order Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-line">
                                    {agency.rows.map((row) => (
                                        <tr
                                            key={`${row.orderId}-${row.productId}`}
                                            className="hover:bg-subtle/50"
                                        >
                                            <td className="px-5 py-4 text-ink-2">
                                                {row.orderId}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-medium text-ink">
                                                    {row.productName}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-right text-ink-2">
                                                {row.orderQuantity.toLocaleString()}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-medium text-ink-2">
                                                    {row.orderStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
