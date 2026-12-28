import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../shared/components/auth";
import { getAgencyStockSummary } from "../../../shared/services/agencyStockService";
import {
  getReadyAllocationDetails,
  removeOutletAllocation,
} from "../../../shared/services/outletAllocationService";
import AllocateToOutletForm from "../components/inventory/AllocateToOutletForm";
import { type Product } from "../../../shared/types/product.types";
import { formatQty, formatUnits, plural } from "../utils/format";
import TruckLoader from "../../../shared/components/TruckLoader";

const card = "rounded-[22px] border border-line bg-surface p-5 md:p-6";
const th = "px-3 py-2 text-left text-xs font-medium text-ink-3";
const td = "px-3 py-3 text-sm text-ink";

function Inventory() {
  const { user } = useAuth();
  const agencyId = user?.agencyId ?? "";
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: stock = [],
    isLoading: stockLoading,
    isError: stockError,
    error,
  } = useQuery({
    queryKey: ["agencyStock", agencyId],
    queryFn: () => getAgencyStockSummary(),
  });

  const { data: ready = [], isLoading: readyLoading } = useQuery({
    queryKey: ["outletAllocations", agencyId, "ready"],
    queryFn: () => getReadyAllocationDetails(agencyId),
  });

  const removeDraft = useMutation({
    mutationFn: removeOutletAllocation,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["outletAllocations"] }),
  });

  // One column per product that appears in the draft.
  const draftProducts: Product[] = [];
  ready
    .flatMap((d) => d.lines)
    .forEach(({ product }) => {
      if (!draftProducts.some((p) => p.productId === product.productId)) {
        draftProducts.push(product);
      }
    });

  const draftQty = ready.reduce((sum, d) => sum + d.totalQty, 0);
  const draftName = [...new Set(ready.map((d) => d.outlet.city))].join(" + ");
  const draftIds = ready.map((d) => d.allocation.outletAllocationId).join(",");

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Inventory & allocation
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          Allocate received stock to retail outlets before creating a delivery
          trip.
        </p>
      </div>

      {stockError && (
        <p className="rounded-2xl bg-bad-bg px-4 py-3 text-sm text-bad">
          {error instanceof Error ? error.message : "Could not load stock."}
        </p>
      )}

      <p className="flex items-center gap-2.5 rounded-2xl bg-ok-bg px-4 py-3 text-sm font-medium text-ok">
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m5 12 5 5L20 7" />
        </svg>
        Dispatch accepted. The stock below is previously received and available
        for allocation.
      </p>

      <section className={card}>
        <h2 className="mb-3 text-base font-bold text-ink md:text-lg">
          Available stock
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem]">
            <thead className="border-b border-line bg-subtle/60">
              <tr>
                <th className={th}>Product</th>
                <th className={th}>On hand</th>
                <th className={th}>Allocated</th>
                <th className={th}>Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {stockLoading && (
                <tr>
                  <td className={td} colSpan={4}>
                    <TruckLoader size="sm" label="Loading stock…" />
                  </td>
                </tr>
              )}
              {!stockLoading && stock.length === 0 && (
                <tr>
                  <td className={`${td} text-ink-3`} colSpan={4}>
                    No stock received yet.
                  </td>
                </tr>
              )}
              {stock.map((row) => {
                const unit = row.product.unitOfMeasure;
                return (
                  <tr key={row.product.productId}>
                    <td className={`${td} font-semibold text-ink`}>
                      {row.product.productName}
                    </td>
                    <td className={td}>{formatQty(row.onHandQty, unit)}</td>
                    <td className={td}>{formatQty(row.allocatedQty, unit)}</td>
                    <td
                      className={`${td} font-semibold ${row.availableQty < 0 ? "text-bad" : "text-brand-ink"}`}
                    >
                      {formatQty(row.availableQty, unit)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card}>
        <h2 className="mb-3 text-base font-bold text-ink md:text-lg">
          Allocate to an outlet
        </h2>
        <AllocateToOutletForm agencyId={agencyId} stock={stock} />
      </section>

      <section className={card}>
        {readyLoading ? (
          <TruckLoader label="Loading allocations…" />
        ) : ready.length === 0 ? (
          <>
            <h2 className="text-base font-bold text-ink md:text-lg">
              Allocation draft
            </h2>
            <p className="mt-2 text-xs text-ink-3">
              No allocations are ready for a trip right now.
            </p>
          </>
        ) : (
          <>
            <h2 className="mb-3 text-base font-bold text-ink md:text-lg">
              Allocation draft • {draftName}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem]">
                <thead className="border-b border-line bg-subtle/60">
                  <tr>
                    <th className={th}>Retail outlet</th>
                    {draftProducts.map((p) => (
                      <th key={p.productId} className={th}>
                        {p.productName}
                      </th>
                    ))}
                    <th className={th}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ready.map((d) => (
                    <tr key={d.allocation.outletAllocationId}>
                      <td className={td}>
                        <span className="font-semibold text-ink">
                          {d.outlet.name}
                        </span>{" "}
                        <span className="text-ink-3">• {d.outlet.city}</span>
                      </td>
                      {draftProducts.map((p) => {
                        const line = d.lines.find(
                          (l) => l.product.productId === p.productId,
                        );
                        return (
                          <td key={p.productId} className={td}>
                            {line
                              ? formatQty(line.quantity, p.unitOfMeasure)
                              : "–"}
                          </td>
                        );
                      })}
                      <td className={td}>
                        <button
                          type="button"
                          disabled={removeDraft.isPending}
                          onClick={() =>
                            removeDraft.mutate(d.allocation.outletAllocationId)
                          }
                          className="cursor-pointer text-xs font-semibold text-bad hover:underline disabled:opacity-60"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink-2">
                <span className="font-semibold">{formatUnits(draftQty)}</span>{" "}
                allocated • {plural(ready.length, "outlet")}
              </p>
              <button
                type="button"
                className="w-full cursor-pointer rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
                onClick={() =>
                  navigate(`/agency/trips/new?allocations=${draftIds}`)
                }
              >
                Create trip with allocation
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default Inventory;
