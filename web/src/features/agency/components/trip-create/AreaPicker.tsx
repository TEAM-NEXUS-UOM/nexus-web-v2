import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAgencyOutlets } from "../../../../shared/services/outletAllocationService";
import { useDropdown } from "../../../../shared/hooks/useDropdown";
import { joinAreas, splitAreas } from "./tripDetailsRules";
import { CheckIcon, ChevronIcon, PinIcon } from "./icons";
import { dropdownPanel, fieldButton, input } from "./ui";

interface Props {
  value: string;
  onChange: (area: string) => void;
  hasError: boolean;
}

const SEARCH_FROM = 6; // show a search box when there are this many areas or more

/**
 * Multi-select dropdown of the areas the agency serves.
 * Areas come from the agency's real outlets (/api/agency/outlets).
 */
function AreaPicker({ value, onChange, hasError }: Props) {
  const { open, ref, toggle } = useDropdown();
  const [search, setSearch] = useState("");

  const { data: outlets = [], isLoading, isError } = useQuery({
    queryKey: ["agencyOutlets"],
    queryFn: getAgencyOutlets,
  });

  // Area name → number of open outlets in it.
  const outletCount = new Map<string, number>();
  outlets.forEach((o) => {
    if (o.city) outletCount.set(o.city, (outletCount.get(o.city) ?? 0) + 1);
  });
  const areas = [...outletCount.keys()].sort();
  const shown = areas.filter((a) =>
    a.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const chosen = splitAreas(value);

  const toggleArea = (area: string) =>
    onChange(
      joinAreas(
        chosen.includes(area)
          ? chosen.filter((a) => a !== area)
          : [...chosen, area],
      ),
    );

  const summary =
    chosen.length === 0
      ? isLoading
        ? "Loading areas…"
        : "Select areas"
      : chosen.length <= 2
        ? chosen.join(", ")
        : `${chosen[0]} + ${chosen.length - 1} more`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        disabled={isLoading || isError}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${fieldButton} disabled:cursor-not-allowed disabled:opacity-60 ${hasError ? "border-bad" : "border-line-strong"}`}
      >
        <PinIcon className="h-4 w-4 text-ink-3" />
        <span className={`flex-1 truncate ${chosen.length ? "" : "text-ink-3"}`}>
          {summary}
        </span>
        {chosen.length > 0 && (
          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">
            {chosen.length}
          </span>
        )}
        <ChevronIcon className="h-4 w-4 text-ink-3" />
      </button>

      {isError && (
        <p className="mt-1 text-xs text-bad">Could not load the agency's areas.</p>
      )}

      {open && (
        <div className={`${dropdownPanel} w-full`}>
          {areas.length >= SEARCH_FROM && (
            <input
              type="search"
              placeholder="Search areas"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${input} mb-2 h-9`}
              autoFocus
            />
          )}

          <div
            role="listbox"
            aria-multiselectable="true"
            aria-label="Operational areas"
            className="max-h-60 overflow-y-auto pr-1"
          >
            {shown.length === 0 && (
              <p className="px-3 py-2 text-xs text-ink-3">
                {areas.length === 0 ? "This agency has no open outlets." : "No matching areas."}
              </p>
            )}
            {shown.map((area) => {
              const selected = chosen.includes(area);
              const count = outletCount.get(area) ?? 0;
              return (
                <button
                  key={area}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => toggleArea(area)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-subtle"
                >
                  <span
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                      selected
                        ? "border-brand bg-brand text-white"
                        : "border-line-strong bg-surface"
                    }`}
                  >
                    {selected && <CheckIcon className="h-3 w-3" />}
                  </span>
                  <span className="flex-1">{area}</span>
                  <span className="text-[11px] text-ink-3">
                    {count} outlet{count === 1 ? "" : "s"}
                  </span>
                </button>
              );
            })}
          </div>

          {chosen.length > 0 && (
            <div className="mt-2 flex justify-end border-t border-line pt-2">
              <button
                type="button"
                onClick={() => onChange("")}
                className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-ink-2 hover:bg-subtle"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AreaPicker;
