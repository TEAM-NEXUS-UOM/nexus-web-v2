import { type AllocationDetail } from "../../../../shared/types/tripPlanning.types";
import { formatKg, formatUnits, pad2 } from "../../utils/format";
import { card, label, pill } from "./ui";

interface Props {
  selected: AllocationDetail[];
  totalQty: number;
  totalKg: number;
}

function SelectedAllocationCard({ selected, totalQty, totalKg }: Props) {
  return (
    <section className={card}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-ink md:text-lg">
          Selected allocation
        </h2>
        {selected.length > 0 && (
          <span className={`${pill} bg-ok-bg text-ok`}>Stock available</span>
        )}
      </div>

      {selected.length === 0 ? (
        <p className="mt-3 text-xs text-ink-3">
          Choose at least one stock allocation to see the load and stops.
        </p>
      ) : (
        <>
          <p className="mt-4 font-display text-4xl font-bold tracking-tight text-ink">
            {formatUnits(totalQty)}
          </p>
          <p className="mt-1 text-xs text-ink-2">
            {formatKg(totalKg)} kg estimated load
          </p>

          <p className={`${label} mt-5`}>Delivery stops</p>
          <ol className="mt-2 flex flex-col gap-2">
            {selected.map((d, index) => (
              <li
                key={d.allocation.outletAllocationId}
                className="flex items-start gap-3 rounded-2xl bg-subtle p-3"
              >
                <span className="text-sm font-bold text-brand-ink">
                  {pad2(index + 1)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {d.outlet.name}
                  </p>
                  <p className="text-xs text-ink-3">
                    {d.outlet.city} • {formatUnits(d.totalQty)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <p className="mt-4 text-xs text-ink-3">
        Vehicle capacity is checked in the next step.
      </p>
    </section>
  );
}

export default SelectedAllocationCard;
