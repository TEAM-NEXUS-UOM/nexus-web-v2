
import type { Product } from "../../../shared/types/product.types";
import type { StockMovement } from "../types/stockMovement.types";

interface StockMovementHistoryProps {
    movements: StockMovement[];
    products: Product[];
    formatDate: (date: string) => string;
}

export default function StockMovementHistory({
    movements,
    products,
    formatDate,
}: StockMovementHistoryProps) {
    const getProduct = (productId: string) =>
        products.find((product) => product.productId === productId);

    return (
        <section
            id="stock-movements"
            className="scroll-mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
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
                <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3 font-medium">Date</th>
                            <th className="px-5 py-3 font-medium">Product</th>
                            <th className="px-5 py-3 font-medium">Movement</th>
                            <th className="px-5 py-3 font-medium">Quantity</th>
                            <th className="px-5 py-3 font-medium">Performed By</th>
                            <th className="px-5 py-3 font-medium">Note</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {movements.map((movement) => {
                            const product = getProduct(movement.productId);

                            return (
                                <tr
                                    key={movement.movementId}
                                    className="hover:bg-slate-50"
                                >
                                    <td className="px-5 py-3 text-slate-500">
                                        {formatDate(movement.createdAt)}
                                    </td>

                                    <td className="px-5 py-3 font-medium text-slate-800">
                                        {product?.productName ?? "Unknown Product"}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {movement.movementType}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {movement.quantity.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 text-slate-500">
                                        {movement.performedBy}
                                    </td>

                                    <td className="px-5 py-3 text-slate-500">
                                        {movement.note || "—"}
                                    </td>
                                </tr>
                            );
                        })}

                        {movements.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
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
