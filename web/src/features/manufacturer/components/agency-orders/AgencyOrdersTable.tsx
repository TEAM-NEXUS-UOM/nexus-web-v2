import { useState } from "react";

import type {
    BackendAgencyOrder,
    BackendAgencyOrderItem,
    ManufacturerStock,
} from "../../services/agencyOrderManagementService";

interface Props {
    orders: BackendAgencyOrder[];
    stockByProductId: Map<string, ManufacturerStock>;
    projectedStockByProductId: Map<string, number>;
    threshold: number;
    savingItemId: string | null;
    processingItemId: string | null;
    onSaveQuantity: (
        itemId: string,
        quantity: number,
    ) => Promise<void>;
    onAllocate: (itemId: string) => Promise<void>;
    onReject: (itemId: string) => Promise<void>;
    onConfirmOrder: (orderId: string) => Promise<void>;
}

function AgencyOrdersTable({
    orders,
    stockByProductId,
    projectedStockByProductId,
    threshold,
    savingItemId,
    processingItemId,
    onSaveQuantity,
    onAllocate,
    onReject,
    onConfirmOrder,
}: Props) {
    const [editingQuantities, setEditingQuantities] =
        useState<Record<string, number>>({});

    const [editingItemId, setEditingItemId] = useState<string | null>(null);

    const handleEdit = (item: BackendAgencyOrderItem) => {
        setEditingItemId(item.orderItemId);

        setEditingQuantities(previous => ({
            ...previous,
            [item.orderItemId]: item.requestedQty,
        }));
    };

    const handleSave = async (item: BackendAgencyOrderItem) => {
        const quantity = editingQuantities[item.orderItemId];

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return;
        }

        await onSaveQuantity(item.orderItemId, quantity);

        setEditingItemId(null);

        setEditingQuantities(previous => {
            const next = { ...previous };
            delete next[item.orderItemId];
            return next;
        });
    };

    if (orders.length === 0) {
        return (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No agency orders were generated for this SAP report.
            </div>
        );
    }

    const agencyGroups = new Map<string, BackendAgencyOrder[]>();

    orders.forEach(order => {
        const existing = agencyGroups.get(order.agencyId) ?? [];
        existing.push(order);
        agencyGroups.set(order.agencyId, existing);
    });

    return (
        <div className="space-y-5">
            {Array.from(agencyGroups.entries()).map(
                ([agencyId, agencyOrders]) => (
                    <section
                        key={agencyId}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                        <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
                            <h3 className="font-semibold text-slate-900">
                                {agencyOrders[0].agencyName}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                {agencyOrders.length} agency order(s)
                            </p>
                        </div>

                        <div className="divide-y divide-slate-200">
                            {agencyOrders.map(order => (
                                <div key={order.orderId}>
                                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                Agency Order
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {order.orderId}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                                                {order.status}
                                            </span>

                                            {order.status === "DRAFT" && (
                                                <button
                                                    type="button"
                                                    disabled={processingItemId === order.orderId}
                                                    onClick={() => onConfirmOrder(order.orderId)}
                                                    className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                                                >
                                                    Confirm Order
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[850px] text-left text-sm">
                                            <thead className="bg-white">
                                                <tr className="border-y border-slate-100 text-xs text-slate-500">
                                                    <th className="px-5 py-3 font-medium">
                                                        Product
                                                    </th>

                                                    <th className="px-5 py-3 font-medium">
                                                        Available Stock
                                                    </th>

                                                    <th className="px-5 py-3 font-medium">
                                                        Requested Qty
                                                    </th>

                                                    <th className="px-5 py-3 font-medium">
                                                        Projected Remaining Stock
                                                    </th>

                                                    <th className="px-5 py-3 font-medium">
                                                        Operations
                                                    </th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {order.items.map(item => {
                                                    const stock = stockByProductId.get(
                                                        item.productId,
                                                    );

                                                    const projected =
                                                        projectedStockByProductId.get(
                                                            item.productId,
                                                        ) ?? 0;

                                                    const isEditing =
                                                        editingItemId === item.orderItemId;

                                                    const quantity =
                                                        editingQuantities[item.orderItemId]
                                                        ?? item.requestedQty;

                                                    const isSaving =
                                                        savingItemId === item.orderItemId;

                                                    const isProcessing =
                                                        processingItemId === item.orderItemId;

                                                    const insufficient =
                                                        projected < 0;

                                                    const lowStock =
                                                        projected >= 0 &&
                                                        projected < threshold;

                                                    return (
                                                        <tr
                                                            key={item.orderItemId}
                                                            className="border-b border-slate-100 last:border-b-0"
                                                        >
                                                            <td className="px-5 py-4">
                                                                <p className="font-medium text-slate-800">
                                                                    {item.productName}
                                                                </p>

                                                                <p className="mt-1 text-xs text-slate-500">
                                                                    {stock?.productCode ?? item.productId}
                                                                </p>
                                                            </td>

                                                            <td className="px-5 py-4 text-slate-700">
                                                                {stock?.quantityAvailable ?? 0}
                                                            </td>

                                                            <td className="px-5 py-4">
                                                                {isEditing ? (
                                                                    <input
                                                                        type="number"
                                                                        min={1}
                                                                        value={quantity}
                                                                        onChange={event => {
                                                                            setEditingQuantities(previous => ({
                                                                                ...previous,
                                                                                [item.orderItemId]: Number(event.target.value),
                                                                            }));
                                                                        }}
                                                                        className="w-24 rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-600"
                                                                    />
                                                                ) : (
                                                                    <span className="font-medium text-slate-800">
                                                                        {item.requestedQty}
                                                                    </span>
                                                                )}
                                                            </td>

                                                            <td className="px-5 py-4">
                                                                <div className="font-semibold text-slate-800">
                                                                    {projected}
                                                                </div>

                                                                {insufficient && (
                                                                    <p className="mt-1 text-xs font-medium text-red-600">
                                                                        Insufficient stock
                                                                    </p>
                                                                )}

                                                                {lowStock && (
                                                                    <p className="mt-1 text-xs font-medium text-amber-600">
                                                                        Below warning threshold
                                                                    </p>
                                                                )}
                                                            </td>

                                                            <td className="px-5 py-4">
                                                                {order.status === "DRAFT" ? (
                                                                    <div className="flex items-center gap-2">
                                                                        {isEditing ? (
                                                                            <>
                                                                                <button
                                                                                    type="button"
                                                                                    disabled={isSaving}
                                                                                    onClick={() => handleSave(item)}
                                                                                    className="rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                                                                                >
                                                                                    {isSaving ? "Saving..." : "Save"}
                                                                                </button>

                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => setEditingItemId(null)}
                                                                                    className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600"
                                                                                >
                                                                                    Cancel
                                                                                </button>
                                                                            </>
                                                                        ) : (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleEdit(item)}
                                                                                className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                                                            >
                                                                                Edit Quantity
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                ) : order.status === "CONFIRMED" ? (
                                                                    <div className="flex items-center gap-2">
                                                                        <button
                                                                            type="button"
                                                                            disabled={isProcessing}
                                                                            onClick={() => onAllocate(item.orderItemId)}
                                                                            className="rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                                                                        >
                                                                            Accept
                                                                        </button>

                                                                        <button
                                                                            type="button"
                                                                            disabled={isProcessing}
                                                                            onClick={() => onReject(item.orderItemId)}
                                                                            className="rounded-md border border-red-300 px-3 py-2 text-xs font-medium text-red-600 disabled:opacity-50"
                                                                        >
                                                                            Reject
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-xs text-slate-500">
                                                                        {item.manufacturerAllocationStatus}
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                ),
            )}
        </div>
    );
}

export default AgencyOrdersTable;