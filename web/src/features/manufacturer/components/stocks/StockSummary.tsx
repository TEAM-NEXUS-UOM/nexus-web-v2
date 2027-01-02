import type { ManufacturerStockSummary } from "../../types/manufacturerStock.types";

interface StockSummaryProps {
    summary: ManufacturerStockSummary;
}

export default function StockSummary({
    summary,
}: StockSummaryProps) {
    return (
        <section id="stock-summary" className="nx-compat nx-themed">
            <h1 className="mb-3 text-lg font-semibold text-slate-900">
                Stock Summary
            </h1>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Registered Products
                    </p>

                    <p className="mt-2 text-xl font-semibold text-slate-900">
                        {summary.totalProducts.toLocaleString()}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Total Stock
                    </p>

                    <p className="mt-2 text-xl font-semibold text-slate-900">
                        {summary.totalQuantityOnHand.toLocaleString()}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Available Stock
                    </p>

                    <p className="mt-2 text-xl font-semibold text-slate-900">
                        {summary.totalQuantityAvailable.toLocaleString()}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Products Requiring Attention
                    </p>

                    <p className="mt-2 text-xl font-semibold text-slate-900">
                        {(
                            summary.lowStockProducts +
                            summary.outOfStockProducts
                        ).toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {summary.lowStockProducts} low stock ·{" "}
                        {summary.outOfStockProducts} out of stock
                    </p>
                </div>
            </div>
        </section>
    );
}