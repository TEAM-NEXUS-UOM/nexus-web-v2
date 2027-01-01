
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
    onSaveQuantity: (
        itemId: string,
        quantity: number,
    ) => Promise<void>;
    onReject: (itemId: string) => Promise<void>;
    onConfirmOrder: (orderId: string) => Promise<void>;
    onContinueToStockManagement: () => void;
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
    onSaveQuantity,
    onReject,
    onConfirmOrder,
    onContinueToStockManagement,
}: Props) {
    const confirmedCount = orders.filter(
        order => order.status === "CONFIRMED",
    ).length;

    const draftCount = orders.filter(
        order => order.status === "DRAFT",
    ).length;

    const rejectedCount = orders.filter(
        order => order.status === "REJECTED",
    ).length;

    return (
        <section className="space-y-5">

            {/* SAP report summary */}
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

                {/* Order status summary */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

                    <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">
                            Total Orders
                        </p>

                        <p className="mt-1 text-xl font-semibold text-slate-800">
                            {orders.length}
                        </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">
                            Draft Orders
                        </p>

                        <p className="mt-1 text-xl font-semibold text-slate-800">
                            {draftCount}
                        </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">
                            Confirmed Orders
                        </p>

                        <p className="mt-1 text-xl font-semibold text-emerald-700">
                            {confirmedCount}
                        </p>
                    </div>
                </div>

                {rejectedCount > 0 && (
                    <p className="mt-3 text-xs text-slate-500">
                        Rejected orders: {rejectedCount}
                    </p>
                )}
            </div>

            {/* Individual agency orders */}
            <AgencyOrdersTable
                orders={orders}
                stockByProductId={stockByProductId}
                projectedStockByProductId={projectedStockByProductId}
                threshold={threshold}
                savingItemId={savingItemId}
                processingItemId={processingItemId}
                onSaveQuantity={onSaveQuantity}
                onReject={onReject}
                onConfirmOrder={onConfirmOrder}
            />

            {/* Continue to Order Stock Management */}
            <div className="flex flex-col items-end gap-2">
                <button
                    type="button"
                    disabled={confirmedCount === 0}
                    onClick={onContinueToStockManagement}
                    className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Continue to Order Stock Management
                </button>

                {confirmedCount === 0 ? (
                    <p className="text-xs text-slate-500">
                        Confirm at least one agency order to continue.
                    </p>
                ) : (
                    <p className="text-xs text-slate-500">
                        {confirmedCount} approved order(s) are ready for stock management.
                    </p>
                )}
            </div>
        </section>
    );
}

export default AgencyOrdersSection;
