import type { StockMovement } from "../../types/stockMovement.types";

interface StockMovementHistoryProps {
    movements: StockMovement[];
    formatDate: (date: string) => string;
}

export default function StockMovementHistory({
    movements,
    formatDate,
}: StockMovementHistoryProps) {
    return (
        <section
            id="stock-movements"
            className="nx-compat nx-themed scroll-mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
            <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-semibold text-slate-900">
                    Stock Movement History
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Review recent stock movements recorded in the system.
                </p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3 font-medium">Date</th>
                            <th className="px-5 py-3 font-medium">Product</th>
                            <th className="px-5 py-3 font-medium">Movement</th>
                            <th className="px-5 py-3 font-medium">Quantity</th>
                            <th className="px-5 py-3 font-medium">Note</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {movements.map((movement) => (
                            <tr
                                key={movement.movementId}
                                className="hover:bg-slate-50"
                            >
                                <td className="px-5 py-3 text-slate-500">
                                    {formatDate(movement.createdAt)}
                                </td>

                                <td className="px-5 py-3">
                                    <p className="font-medium text-slate-800">
                                        {movement.productName}
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {movement.productCode}
                                    </p>
                                </td>

                                <td className="px-5 py-3 text-slate-700">
                                    {movement.movementType}
                                </td>

                                <td className="px-5 py-3 text-slate-700">
                                    {movement.quantity.toLocaleString()}
                                </td>

                                <td className="px-5 py-3 text-slate-500">
                                    {movement.note || "—"}
                                </td>
                            </tr>
                        ))}

                        {movements.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-10 text-center text-slate-500"
                                >
                                    No stock movements recorded yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}