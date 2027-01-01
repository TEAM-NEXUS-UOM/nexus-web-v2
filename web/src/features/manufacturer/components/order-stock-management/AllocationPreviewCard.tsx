import type {
    AgencyOrderResponse,
} from "../../../../api/types";

import type {
    ReportAllocationPreviewResponse,
    ManufacturerStockResponse,
} from "../../services/stockAllocationService";

interface AllocationPreviewCardProps {
    preview: ReportAllocationPreviewResponse;
    orders: AgencyOrderResponse[];
    stockByProductId: Map<string, ManufacturerStockResponse>;
    getStatusStyle: (status?: string) => string;
}

export default function AllocationPreviewCard({
    preview,
    orders,
    stockByProductId,
    getStatusStyle,
}: AllocationPreviewCardProps) {
    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Allocation Preview
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Proposed product-level allocation
                            percentages and quantities.
                        </p>
                    </div>

                    {preview.alreadyConfirmed && (
                        <span className="rounded-md border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                            Already Confirmed
                        </span>
                    )}
                </div>
            </div>

            {/* Product-level allocation */}
            <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                        <tr>
                            <th className="px-4 py-3 font-medium">Product</th>
                            <th className="px-4 py-3 font-medium">Total Requested</th>
                            <th className="px-4 py-3 font-medium">Available Stock</th>
                            <th className="px-4 py-3 font-medium">Allocation %</th>
                            <th className="px-4 py-3 font-medium">Proposed Allocated</th>
                            <th className="px-4 py-3 font-medium">Unallocated</th>
                        </tr>
                    </thead>

                    <tbody>
                        {preview.products.map((product) => {
                            const inventory = stockByProductId.get(
                                product.productId,
                            );

                            return (
                                <tr
                                    key={product.productId}
                                    className="border-t border-slate-100"
                                >
                                    <td className="px-4 py-3 font-medium text-slate-800">
                                        {inventory?.productName ??
                                            product.productId}
                                    </td>

                                    <td className="px-4 py-3 text-slate-700">
                                        {product.totalRequested.toLocaleString()}
                                    </td>

                                    <td className="px-4 py-3 text-slate-700">
                                        {product.availableStock.toLocaleString()}
                                    </td>

                                    <td className="px-4 py-3 font-semibold text-[#2858a8]">
                                        {product.allocationPercentage.toFixed(2)}%
                                    </td>

                                    <td className="px-4 py-3 font-semibold text-green-700">
                                        {product.proposedAllocatedQty.toLocaleString()}
                                    </td>

                                    <td className="px-4 py-3 font-semibold text-amber-700">
                                        {product.unallocatedQty.toLocaleString()}
                                    </td>
                                </tr>
                            );
                        })}

                        {preview.products.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-8 text-center text-slate-500"
                                >
                                    No eligible product lines were found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Agency-level allocation */}
            <div className="border-t border-slate-200 p-5">
                <h3 className="font-semibold text-slate-900">
                    Agency-wise proposed quantities
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    Review the proposed allocation for each order
                    before confirming.
                </p>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-3 py-3 font-medium">Order</th>
                                <th className="px-3 py-3 font-medium">Product</th>
                                <th className="px-3 py-3 font-medium">Requested</th>
                                <th className="px-3 py-3 font-medium">Proposed Allocated</th>
                                <th className="px-3 py-3 font-medium">Unallocated</th>
                                <th className="px-3 py-3 font-medium">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {preview.items.map((item) => {
                                const order = orders.find(
                                    (entry) => entry.orderId === item.orderId,
                                );

                                const orderItem = order?.items?.find(
                                    (entry) =>
                                        entry.orderItemId === item.orderItemId,
                                );

                                const inventory = stockByProductId.get(
                                    item.productId,
                                );

                                return (
                                    <tr
                                        key={item.orderItemId}
                                        className="border-t border-slate-100"
                                    >
                                        <td className="px-3 py-3 text-slate-700">
                                            <div className="font-medium">
                                                {order?.agencyName ?? "Unknown Agency"}
                                            </div>

                                            <div className="text-xs text-slate-500">
                                                {item.orderId}
                                            </div>
                                        </td>

                                        <td className="px-3 py-3 font-medium text-slate-800">
                                            {orderItem?.productName ??
                                                inventory?.productName ??
                                                item.productId}
                                        </td>

                                        <td className="px-3 py-3 text-slate-700">
                                            {item.requestedQty.toLocaleString()}
                                        </td>

                                        <td className="px-3 py-3 font-semibold text-green-700">
                                            {item.proposedAllocatedQty.toLocaleString()}
                                        </td>

                                        <td className="px-3 py-3 font-semibold text-amber-700">
                                            {item.unallocatedQty.toLocaleString()}
                                        </td>

                                        <td className="px-3 py-3">
                                            <span
                                                className={`inline-flex rounded-md border px-2 py-1 text-xs font-medium ${getStatusStyle(item.allocationStatus)}`}
                                            >
                                                {item.allocationStatus.replaceAll(
                                                    "_",
                                                    " ",
                                                )}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}

                            {preview.items.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-3 py-6 text-center text-slate-500"
                                    >
                                        No eligible order lines found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}