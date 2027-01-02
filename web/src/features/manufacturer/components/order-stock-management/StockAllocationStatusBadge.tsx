interface StockAllocationStatusBadgeProps {
    status?: string;
    getStatusStyle: (status?: string) => string;
}

export default function StockAllocationStatusBadge({
    status,
    getStatusStyle,
}: StockAllocationStatusBadgeProps) {
    const currentStatus = status ?? "PENDING";

    return (
        <span
            className={`inline-flex rounded-md border px-2 py-1 text-xs font-medium ${getStatusStyle(currentStatus)}`}
        >
            {currentStatus.replaceAll("_", " ")}
        </span>
    );
}