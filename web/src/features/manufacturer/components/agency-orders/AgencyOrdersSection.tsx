import type {
    BackendAgencyOrder,
    ManufacturerStock,
} from "../../services/agencyOrderManagementService";

import AgencyOrdersTable from "./AgencyOrdersTable";

interface Props {
    reportId: string;
    reportFileName: string;
    reportDate: string;
    orders: BackendAgencyOrder[];
    stockByProductId: Map<string, ManufacturerStock>;
    projectedStockByProductId: Map<string, number>;
    threshold: number;
    savingItemId: string | null;
    processingItemId: string | null;
    confirmingReport: boolean;
    onSaveQuantity: (
        itemId: string,
        quantity: number,
    ) => Promise<void>;
    onAllocate: (itemId: string) => Promise<void>;
    onReject: (itemId: string) => Promise<void>;
    onConfirmOrder: (orderId: string) => Promise<void>;
    onConfirmReport: () => Promise<void>;
}

function AgencyOrdersSection({
    reportId,
    reportFileName,
    reportDate,
    orders,
    stockByProductId,
    projectedStockByProductId,
    threshold,
    savingItemId,
    processingItemId,
    confirmingReport,
    onSaveQuantity,
    onAllocate,
    onReject,
    onConfirmOrder,
    onConfirmReport,
}: Props) {
    const allDraft = orders.length > 0 &&
        orders.every(order => order.status === "DRAFT");

    const confirmedCount = orders.filter(
        order => order.status === "CONFIRMED",
    ).length;

    return (
        <section className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            {reportFileName}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            SAP Report Date: {reportDate}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Report ID: {reportId}
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="text-sm text-slate-500">
                            Agency Orders
                        </p>

                        <p className="text-2xl font-semibold text-slate-900">
                            {orders.length}
                        </p>
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">Total Orders</p>
                        <p className="mt-1 text-xl font-semibold text-slate-800">
                            {orders.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">Draft Orders</p>
                        <p className="mt-1 text-xl font-semibold text-slate-800">
                            {orders.filter(order => order.status === "DRAFT").length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">Confirmed Orders</p>
                        <p className="mt-1 text-xl font-semibold text-slate-800">
                            {confirmedCount}
                        </p>
                    </div>
                </div>
            </div>

            <AgencyOrdersTable
                orders={orders}
                stockByProductId={stockByProductId}
                projectedStockByProductId={projectedStockByProductId}
                threshold={threshold}
                savingItemId={savingItemId}
                processingItemId={processingItemId}
                onSaveQuantity={onSaveQuantity}
                onAllocate={onAllocate}
                onReject={onReject}
                onConfirmOrder={onConfirmOrder}
            />

            <div className="flex flex-col items-end gap-2">
                <button
                    type="button"
                    disabled={!allDraft || confirmingReport}
                    onClick={onConfirmReport}
                    className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {confirmingReport
                        ? "Confirming Report..."
                        : "Confirm Entire SAP Report"}
                </button>

                {!allDraft && orders.length > 0 && (
                    <p className="text-xs text-slate-500">
                        Entire-report confirmation is available only when every order is DRAFT.
                    </p>
                )}
            </div>
        </section>
    );
}

export default AgencyOrdersSection;