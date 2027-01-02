import type {
    AgencyOrderItemResponse,
} from "../../../../api/types";

import type {
    ManufacturerStockResponse,
    ItemAllocationPreview,
} from "../../services/stockAllocationService";

import type {
    AgencyGroup,
    AllocationAgencyOrderItem,
} from "../../hooks/useStockAllocation";

import StockAllocationStatusBadge from "./StockAllocationStatusBadge";

interface AgencyOrdersCardProps {
    agencyGroups: AgencyGroup[];
    reportId: string | null;
    previewItemsById: Map<string, ItemAllocationPreview>;
    actionLoading: string | null;

    getInventoryForItem: (
        item: AgencyOrderItemResponse,
    ) => ManufacturerStockResponse | undefined;

    getStatusStyle: (status?: string) => string;

    onConfirmOrder: (orderId: string) => void;
    onReject: (itemId: string) => void;
}

export default function AgencyOrdersCard({
    agencyGroups,
    reportId,
    previewItemsById,
    actionLoading,
    getInventoryForItem,
    getStatusStyle,
    onConfirmOrder,
    onReject,
}: AgencyOrdersCardProps) {
    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* Card Header */}
            <div className="border-b border-slate-200 p-5">
                <h2 className="text-lg font-semibold text-slate-900">
                    Agency Orders
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                    Orders are grouped by agency. Each order and its
                    product lines are displayed separately.
                </p>
            </div>

            {/* Empty State */}
            {agencyGroups.length === 0 ? (
                <div className="p-10 text-center">
                    <h3 className="font-semibold text-slate-800">
                        No agency orders found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Generate agency orders from the selected SAP
                        report before allocating stock.
                    </p>
                </div>
            ) : (
                <div className="space-y-6 p-5">

                    {/* Agency Groups */}
                    {agencyGroups.map((agency) => (
                        <div
                            key={agency.key}
                            className="overflow-hidden rounded-lg border border-slate-200"
                        >

                            {/* Agency Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {agency.name}
                                    </h3>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {agency.orders.length} order(s)
                                    </p>
                                </div>

                                <span className="text-xs font-medium text-slate-500">
                                    AGENCY
                                </span>
                            </div>

                            {/* Agency Orders */}
                            {agency.orders.map((order) => {
                                const status = order.status ?? "DRAFT";

                                const isDraft = status === "DRAFT";
                                const isConfirmed = status === "CONFIRMED";

                                return (
                                    <div
                                        key={order.orderId}
                                        className="border-t border-slate-200"
                                    >

                                        {/* Order Header */}
                                        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">

                                            <div>
                                                <p className="text-sm font-semibold text-slate-800">
                                                    Order: {order.orderId}
                                                </p>

                                                <p className="mt-0.5 text-xs text-slate-500">
                                                    SAP Report:{" "}
                                                    {order.reportFileName ?? reportId}
                                                </p>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">

                                                {/* Order Status */}
                                                <span
                                                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${isConfirmed
                                                            ? "border-green-200 bg-green-50 text-green-700"
                                                            : "border-slate-200 bg-white text-slate-600"
                                                        }`}
                                                >
                                                    {status.replaceAll("_", " ")}
                                                </span>

                                                {/* Confirm Order */}
                                                {isDraft && order.orderId && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            onConfirmOrder(order.orderId!)
                                                        }
                                                        disabled={actionLoading !== null}
                                                        className="rounded-lg bg-[#2858a8] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                                                    >
                                                        {actionLoading === order.orderId
                                                            ? "Confirming..."
                                                            : "Confirm Order"}
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Product Lines Table */}
                                        <div className="overflow-x-auto">
                                            <table className="w-full min-w-[900px] text-left text-sm">

                                                <thead>
                                                    <tr className="border-y border-slate-100 bg-white text-slate-500">
                                                        <th className="px-3 py-3 font-medium">
                                                            Product
                                                        </th>

                                                        <th className="px-3 py-3 font-medium">
                                                            Requested
                                                        </th>

                                                        <th className="px-3 py-3 font-medium">
                                                            Available Stock
                                                        </th>

                                                        <th className="px-3 py-3 font-medium">
                                                            Proposed Allocated
                                                        </th>

                                                        <th className="px-3 py-3 font-medium">
                                                            Unallocated
                                                        </th>

                                                        <th className="px-3 py-3 font-medium">
                                                            Status
                                                        </th>

                                                        <th className="px-3 py-3 font-medium">
                                                            Operations
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {(order.items ?? []).map((item) => {
                                                        const allocationItem =
                                                            item as AllocationAgencyOrderItem;

                                                        const inventory =
                                                            getInventoryForItem(item);

                                                        const itemId = item.orderItemId;

                                                        const itemPreview = itemId
                                                            ? previewItemsById.get(itemId)
                                                            : undefined;

                                                        const itemStatus =
                                                            itemPreview?.allocationStatus ??
                                                            allocationItem.manufacturerAllocationStatus ??
                                                            "PENDING";

                                                        return (
                                                            <tr
                                                                key={
                                                                    itemId ??
                                                                    `${item.productId}-${item.requestedQty}`
                                                                }
                                                                className="border-b border-slate-100"
                                                            >

                                                                {/* Product */}
                                                                <td className="px-3 py-4">
                                                                    <p className="font-medium text-slate-800">
                                                                        {item.productName ?? "Unknown Product"}
                                                                    </p>

                                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                                        {inventory?.productCode ?? item.productId}
                                                                    </p>
                                                                </td>

                                                                {/* Requested Quantity */}
                                                                <td className="px-3 py-4 text-slate-700">
                                                                    {(item.requestedQty ?? 0).toLocaleString()}
                                                                </td>

                                                                {/* Available Stock */}
                                                                <td className="px-3 py-4 text-slate-700">
                                                                    {(inventory?.quantityAvailable ?? 0).toLocaleString()}
                                                                </td>

                                                                {/* Proposed Allocated */}
                                                                <td className="px-3 py-4 font-semibold text-green-700">
                                                                    {itemPreview
                                                                        ? itemPreview.proposedAllocatedQty.toLocaleString()
                                                                        : allocationItem.manufacturerAllocatedQty?.toLocaleString() ?? "—"}
                                                                </td>

                                                                {/* Unallocated */}
                                                                <td className="px-3 py-4 font-semibold text-amber-700">
                                                                    {itemPreview
                                                                        ? itemPreview.unallocatedQty.toLocaleString()
                                                                        : "—"}
                                                                </td>

                                                                {/* Allocation Status */}
                                                                <td className="px-3 py-4">
                                                                    <StockAllocationStatusBadge
                                                                        status={itemStatus}
                                                                        getStatusStyle={getStatusStyle}
                                                                    />
                                                                </td>

                                                                {/* Operations */}
                                                                <td className="px-3 py-4">

                                                                    {/* Reject Product Line */}
                                                                    {isConfirmed &&
                                                                        itemStatus === "PENDING" &&
                                                                        itemId && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    onReject(itemId)
                                                                                }
                                                                                disabled={actionLoading !== null}
                                                                                className="rounded-md border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                                                                            >
                                                                                Reject
                                                                            </button>
                                                                        )}

                                                                    {/* Draft Order */}
                                                                    {isDraft && (
                                                                        <span className="text-xs text-slate-400">
                                                                            Confirm order first
                                                                        </span>
                                                                    )}

                                                                    {/* No Available Action */}
                                                                    {isConfirmed &&
                                                                        itemStatus !== "PENDING" && (
                                                                            <span className="text-xs text-slate-400">
                                                                                No action available
                                                                            </span>
                                                                        )}
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}

                                                    {/* Empty Product Lines */}
                                                    {(order.items ?? []).length === 0 && (
                                                        <tr>
                                                            <td
                                                                colSpan={7}
                                                                className="px-3 py-6 text-center text-slate-500"
                                                            >
                                                                No product lines found.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}