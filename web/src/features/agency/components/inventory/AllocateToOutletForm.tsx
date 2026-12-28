import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addOutletAllocation,
  getAgencyOutlets,
} from "../../../../shared/services/outletAllocationService";
import type { AgencyStockSummary } from "../../../../shared/types/agencyStock.types";
import { formatQty } from "../../utils/format";

interface Props {
  agencyId: string;
  stock: AgencyStockSummary[];
}

const field =
  "h-10 w-full rounded-xl border border-line-strong bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none";

/** Picks an outlet and the quantity of each product to send there on the next trip. */
function AllocateToOutletForm({ agencyId, stock }: Props) {
  const queryClient = useQueryClient();
  const [outletId, setOutletId] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addedTo, setAddedTo] = useState<string | null>(null);

  const { data: outlets = [], isLoading: outletsLoading } = useQuery({
    queryKey: ["agencyOutlets"],
    queryFn: getAgencyOutlets,
  });

  const available = stock.filter((s) => s.availableQty > 0);

  const tooMuch = available.find(
    (s) => (quantities[s.product.productId] ?? 0) > s.availableQty,
  );

  const allocate = useMutation({
    mutationFn: () =>
      addOutletAllocation({
        agencyId,
        outletId,
        lines: Object.entries(quantities).map(([productId, quantity]) => ({
          productId,
          quantity,
        })),
      }),
    onSuccess: () => {
      setAddedTo(outlets.find((o) => o.outletId === outletId)?.name ?? null);
      setOutletId("");
      setQuantities({});
      queryClient.invalidateQueries({ queryKey: ["outletAllocations"] });
      queryClient.invalidateQueries({ queryKey: ["agencyDashboard"] });
    },
  });

  const setQty = (productId: string, value: string) => {
    const qty = Math.max(0, Math.floor(Number(value) || 0));
    setQuantities((prev) => ({ ...prev, [productId]: qty }));
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!tooMuch) allocate.mutate();
      }}
    >
      <label className="text-xs font-medium text-ink-2" htmlFor="alloc-outlet">
        Retail outlet
      </label>
      <select
        id="alloc-outlet"
        className={field}
        value={outletId}
        onChange={(e) => {
          setOutletId(e.target.value);
          setAddedTo(null);
        }}
        required
      >
        <option value="">
          {outletsLoading
            ? "Loading outlets…"
            : outlets.length === 0
              ? "No open outlets"
              : "Select an outlet"}
        </option>
        {outlets.map((o) => (
          <option key={o.outletId} value={o.outletId}>
            {o.name} • {o.city}
          </option>
        ))}
      </select>

      {available.length === 0 ? (
        <p className="text-xs text-ink-3">No stock is available to allocate.</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {available.map((s) => (
            <label
              key={s.product.productId}
              className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2"
            >
              <span className="text-sm text-ink">
                {s.product.productName}
                <span className="block text-xs text-ink-3">
                  {formatQty(s.availableQty, s.product.unitOfMeasure)} available
                </span>
              </span>
              <input
                type="number"
                min={0}
                max={s.availableQty}
                inputMode="numeric"
                className={`${field} w-24`}
                value={quantities[s.product.productId] || ""}
                placeholder="0"
                onChange={(e) => setQty(s.product.productId, e.target.value)}
              />
            </label>
          ))}
        </div>
      )}

      {tooMuch && (
        <p className="text-sm text-bad">
          {tooMuch.product.productName}: only{" "}
          {formatQty(tooMuch.availableQty, tooMuch.product.unitOfMeasure)}{" "}
          available.
        </p>
      )}
      {addedTo && (
        <p role="status" className="rounded-xl bg-ok-bg px-3 py-2 text-sm text-ok">
          Added {addedTo} to the allocation draft below.
        </p>
      )}
      {allocate.isError && (
        <p className="text-sm text-bad">
          {allocate.error instanceof Error
            ? allocate.error.message
            : "Could not add the allocation."}
        </p>
      )}

      <button
        type="submit"
        disabled={allocate.isPending || !!tooMuch || available.length === 0}
        className="w-full cursor-pointer rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:self-start"
      >
        Add to allocation draft
      </button>
    </form>
  );
}

export default AllocateToOutletForm;
