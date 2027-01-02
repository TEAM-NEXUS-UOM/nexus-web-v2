interface AllocationControlsCardProps {
    allOrdersConfirmed: boolean;
    actionLoading: string | null;
    hasPreview: boolean;
    alreadyConfirmed: boolean;
    onPreview: () => void;
    onConfirm: () => void;
}

export default function AllocationControlsCard({
    allOrdersConfirmed,
    actionLoading,
    hasPreview,
    alreadyConfirmed,
    onPreview,
    onConfirm,
}: AllocationControlsCardProps) {
    return (
        <section className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <h2 className="text-sm font-semibold text-blue-900">
                Report-wide allocation
            </h2>

            <p className="mt-1 text-sm text-blue-800">
                The system calculates one allocation percentage per
                product using the combined demand from all eligible
                agency orders. Preview the proposed quantities before
                confirming. Preview does not reserve stock.
            </p>

            {!allOrdersConfirmed && (
                <p className="mt-2 text-sm font-medium text-blue-900">
                    Confirm all agency orders before generating an
                    allocation preview.
                </p>
            )}

            <div className="mt-4 flex flex-wrap gap-3">
                <button
                    type="button"
                    onClick={onPreview}
                    disabled={
                        actionLoading !== null ||
                        !allOrdersConfirmed
                    }
                    className="rounded-lg border border-[#2858a8] bg-white px-4 py-2.5 text-sm font-semibold text-[#2858a8] hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {actionLoading === "preview"
                        ? "Generating Preview..."
                        : "Preview Allocation"}
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={
                        actionLoading !== null ||
                        !hasPreview ||
                        alreadyConfirmed
                    }
                    className="rounded-lg bg-[#2858a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {actionLoading === "confirm-allocation"
                        ? "Confirming..."
                        : "Confirm Allocation"}
                </button>
            </div>
        </section>
    );
}