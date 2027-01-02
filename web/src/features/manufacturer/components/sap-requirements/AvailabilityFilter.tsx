interface AvailabilityFilterProps {
    value: "ALL" | "SUFFICIENT" | "INSUFFICIENT";
    onChange: (value: "ALL" | "SUFFICIENT" | "INSUFFICIENT") => void;
}

export default function AvailabilityFilter({
    value,
    onChange,
}: AvailabilityFilterProps) {
    return (
        <div className="flex items-center gap-2">
            <label className="text-sm text-slate-600">
                Availability
            </label>

            <select
                value={value}
                onChange={(e) =>
                    onChange(
                        e.target.value as AvailabilityFilterProps["value"]
                    )
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2858a8]"
            >
                <option value="ALL">All</option>
                <option value="SUFFICIENT">Sufficient</option>
                <option value="INSUFFICIENT">Insufficient</option>
            </select>
        </div>
    );
}
