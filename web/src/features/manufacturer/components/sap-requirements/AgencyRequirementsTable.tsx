
import type { SapReportItem } from "../../types/sapReport.types";
import StockAvailabilityBadge from "./StockAvailabilityBadge";

interface AgencyRequirementsTableProps {
    items: SapReportItem[];
    availableStockByProduct: Record<string, number>;
}

export default function AgencyRequirementsTable({ items, availableStockByProduct }: AgencyRequirementsTableProps) {
    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-semibold text-slate-900">Agency Requirements</h2>
                <p className="mt-1 text-sm text-slate-500">Agency-wise product requirements and manufacturing stock review.</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3">Agency</th>
                            <th className="px-5 py-3">Product</th>
                            <th className="px-5 py-3">Required</th>
                            <th className="px-5 py-3">Available Stock</th>
                            <th className="px-5 py-3">Availability</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {items.map((item) => {
                            const available = availableStockByProduct[item.productId] ?? 0;
                            return (
                                <tr key={item.reportItemId} className="hover:bg-slate-50">
                                    <td className="px-5 py-4 font-medium text-slate-800">{item.agencyName}</td>
                                    <td className="px-5 py-4 text-slate-700">{item.productName}</td>
                                    <td className="px-5 py-4 text-slate-600">{item.quantity.toLocaleString()}</td>
                                    <td className="px-5 py-4 text-slate-600">{available.toLocaleString()}</td>
                                    <td className="px-5 py-4">
                                        <StockAvailabilityBadge requiredQuantity={item.quantity} availableQuantity={available} />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {items.length === 0 && <p className="p-5 text-sm text-slate-500">No agency requirements available.</p>}
            </div>
        </section>
    );
}
