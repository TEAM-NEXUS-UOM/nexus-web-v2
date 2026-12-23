import type { Product } from "../../../shared/types/product.types";

interface StockSummaryProps {
    activeProducts: Product[];
    totalStock: number;
    totalAvailable: number;
    lowStockCount: number;
    outOfStockCount: number;
}

export default function StockSummary({
    activeProducts,
    totalStock,
    totalAvailable,
    lowStockCount,
    outOfStockCount,
}: StockSummaryProps) {
    return (
        <section id="stock-summary">
            <div className="mb-3">
                <h2 className="text-lg font-semibold text-slate-900">
                    Stock Summary
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    A quick overview of your manufacturing inventory.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Registered Products
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {activeProducts.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Total Stock
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {totalStock.toLocaleString()}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Available Stock
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {totalAvailable.toLocaleString()}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <p className="text-sm text-slate-500">
                        Products Requiring Attention
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-slate-900">
                        {lowStockCount + outOfStockCount}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {lowStockCount} low stock · {outOfStockCount} out
                        of stock
                    </p>
                </div>
            </div>
        </section>
    );
}
