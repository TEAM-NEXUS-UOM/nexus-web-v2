interface AllocationSummaryCardsProps {
    orderCount: number;
    agencyCount: number;
    totalRequested: number;
    totalAvailable: number;
}

export default function AllocationSummaryCards({
    orderCount,
    agencyCount,
    totalRequested,
    totalAvailable,
}: AllocationSummaryCardsProps) {
    const cards = [
        {
            label: "Agency Orders",
            value: orderCount,
        },
        {
            label: "Agencies",
            value: agencyCount,
        },
        {
            label: "Total Requested",
            value: totalRequested,
        },
        {
            label: "Available Stock",
            value: totalAvailable,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                    <p className="text-sm text-slate-500">
                        {card.label}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {card.value.toLocaleString()}
                    </p>
                </div>
            ))}
        </div>
    );
}