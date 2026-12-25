
import type { ManufacturerStock } from "../../types/manufacturerStock.types";
import type { ReactNode } from "react";

export type StockFilter =
    | "ALL"
    | "IN_STOCK"
    | "LOW_STOCK"
    | "OUT_OF_STOCK";

interface InventoryOverviewProps {
    search: string;
    activeFilter: StockFilter;
    filteredInventory: ManufacturerStock[];
    onSearchChange: (value: string) => void;
    onFilterChange: (value: StockFilter) => void;
    getStatus: (item: ManufacturerStock) => string;
    getStatusLabel: (status: string) => string;
    onAddStock: (productId?: string) => void;
    onManageStock: (productId?: string) => void;
    onStockCorrection: (productId?: string) => void;
    uploadAction: ReactNode;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500 focus:ring-2 focus:ring-blue-100";

const actionClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

const tableActionClass =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-lg font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50";

export default function InventoryOverview({
    search,
    activeFilter,
    filteredInventory,
    onSearchChange,
    onFilterChange,
    getStatus,
    getStatusLabel,
    onAddStock,
    onManageStock,
    onStockCorrection,
    uploadAction,
}: InventoryOverviewProps) {
    return (
        <section
            id="inventory-overview"
            className="nx-compat scroll-mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
            <div className="space-y-4 border-b border-slate-200 p-5">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Inventory Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        View, search, filter and manage current stock levels.
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2 xl:flex-row xl:items-center">
                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                onSearchChange(event.target.value)
                            }
                            placeholder="Search product..."
                            aria-label="Search inventory products"
                            className={`${inputClass} xl:max-w-xs`}
                        />

                        <select
                            value={activeFilter}
                            onChange={(event) =>
                                onFilterChange(event.target.value as StockFilter)
                            }
                            aria-label="Filter inventory by stock status"
                            className={`${inputClass} xl:max-w-48`}
                        >
                            <option value="ALL">All Stock</option>
                            <option value="IN_STOCK">In Stock</option>
                            <option value="LOW_STOCK">Low Stock</option>
                            <option value="OUT_OF_STOCK">Out of Stock</option>
                        </select>

                        <div className="flex flex-wrap gap-2">
                            {uploadAction}

                            <button
                                type="button"
                                onClick={() => onAddStock()}
                                className={actionClass}
                            >
                                + Add Stock
                            </button>

                            <button
                                type="button"
                                onClick={() => onManageStock()}
                                className={actionClass}
                            >
                                Manage Stock
                            </button>

                            <button
                                type="button"
                                onClick={() => onStockCorrection()}
                                className={actionClass}
                            >
                                Stock Correction
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3 font-medium">Product</th>
                            <th className="px-5 py-3 font-medium">Code</th>
                            <th className="px-5 py-3 font-medium">On Hand</th>
                            <th className="px-5 py-3 font-medium">Reserved</th>
                            <th className="px-5 py-3 font-medium">Available</th>
                            <th className="px-5 py-3 font-medium">Minimum Stock</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {filteredInventory.map((item) => {
                            const status = getStatus(item);

                            return (
                                <tr
                                    key={item.productId}
                                    className="transition hover:bg-slate-50"
                                >
                                    <td className="px-5 py-3 font-medium text-slate-800">
                                        {item.productName}
                                    </td>

                                    <td className="px-5 py-3 text-slate-500">
                                        {item.productCode}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {item.quantityOnHand.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {item.quantityReserved.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 font-medium text-slate-800">
                                        {item.quantityAvailable.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {item.minimumStockLevel.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3">
                                        <span className="inline-flex rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                                            {getStatusLabel(status)}
                                        </span>
                                    </td>

                                    <td className="px-5 py-3">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onAddStock(item.productId)
                                                }
                                                title={`Add stock to ${item.productName}`}
                                                aria-label={`Add stock to ${item.productName}`}
                                                className={tableActionClass}
                                            >
                                                +
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onStockCorrection(item.productId)
                                                }
                                                title={`Correct stock for ${item.productName}`}
                                                aria-label={`Correct stock for ${item.productName}`}
                                                className={tableActionClass}
                                            >
                                                −
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onManageStock(item.productId)
                                                }
                                                title={`Manage minimum stock for ${item.productName}`}
                                                aria-label={`Manage minimum stock for ${item.productName}`}
                                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                                            >
                                                Manage
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}

                        {filteredInventory.length === 0 && (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-5 py-10 text-center text-slate-500"
                                >
                                    No inventory records found. Try changing your search or filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
