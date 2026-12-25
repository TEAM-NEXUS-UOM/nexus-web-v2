
interface StockAvailabilityBadgeProps {
    requiredQuantity: number;
    availableQuantity: number;
}

export default function StockAvailabilityBadge({
    requiredQuantity,
    availableQuantity,
}: StockAvailabilityBadgeProps) {
    const sufficient = availableQuantity >= requiredQuantity;

    return (
        <span className="inline-flex bg-transparent text-inherit border-0 shadow-none font-normal text-xs">
            {sufficient ? "Sufficient" : "Insufficient"}
        </span>
    );
}
