
import type { InventoryItem } from "../../../shared/types/inventoryItem.types";
import type { Product } from "../../../shared/types/product.types";

export type StockFilter =
    | "ALL"
    | "IN_STOCK"
    | "LOW_STOCK"
    | "OUT_OF_STOCK";

interface InventoryOverviewProps {
    inventory: InventoryItem[];
    products: Product[];
    search: string;
    activeFilter: StockFilter;
    filteredInventory: InventoryItem[];
    onSearchChange: (value: string) => void;
    onFilterChange: (value: StockFilter) => void;
    getStatus: (item: InventoryItem) => string;
    getStatusLabel: (status: string) => string;
    getAvailable: (item: InventoryItem) => number;
}

const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-500";

export default function InventoryOverview({
    search,
    activeFilter,
    filteredInventory,
    products,
    onSearchChange,
    onFilterChange,
    getStatus,
    getStatusLabel,
    getAvailable,
}: InventoryOverviewProps) {
    const getProduct = (productId: string) =>
        products.find((product) => product.productId === productId);

    return (
        <section
            id="inventory-overview"
            className="scroll-mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
            <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 lg:flex-row lg:items-center">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Inventory Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        View and filter current stock levels across
                        registered products.
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                        type="text"
                        value={search}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Search product..."
                        aria-label="Search inventory products"
                        className={`${inputClass} sm:w-56`}
                    />

                    <select
                        value={activeFilter}
                        onChange={(event) =>
                            onFilterChange(event.target.value as StockFilter)
                        }
                        aria-label="Filter inventory by stock status"
                        className={`${inputClass} sm:w-48`}
                    >
                        <option value="ALL">All Stock</option>
                        <option value="IN_STOCK">In Stock</option>
                        <option value="LOW_STOCK">Low Stock</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-5 py-3 font-medium">Product</th>
                            <th className="px-5 py-3 font-medium">Code</th>
                            <th className="px-5 py-3 font-medium">On Hand</th>
                            <th className="px-5 py-3 font-medium">Reserved</th>
                            <th className="px-5 py-3 font-medium">Available</th>
                            <th className="px-5 py-3 font-medium">Reorder Level</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {filteredInventory.map((item) => {
                            const product = getProduct(item.productId);
                            const available = getAvailable(item);
                            const status = getStatus(item);

                            return (
                                <tr
                                    key={item.inventoryItemId}
                                    className="hover:bg-slate-50"
                                >
                                    <td className="px-5 py-3 font-medium text-slate-800">
                                        {product?.productName ?? "Unknown Product"}
                                    </td>

                                    <td className="px-5 py-3 text-slate-500">
                                        {product?.productCode ?? "—"}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {item.quantityOnHand.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {item.reservedQuantity.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 font-medium text-slate-800">
                                        {available.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3 text-slate-700">
                                        {item.reorderLevel.toLocaleString()}
                                    </td>

                                    <td className="px-5 py-3">
                                        <span className="inline-flex rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700">
                                            {getStatusLabel(status)}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}

                        {filteredInventory.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-10 text-center text-slate-500"
                                >
                                    No inventory records found. Try
                                    changing your search or filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
