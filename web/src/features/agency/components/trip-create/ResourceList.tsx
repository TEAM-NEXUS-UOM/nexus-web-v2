import { useState } from "react";
import { type Id } from "../../../../shared/types/common";
import { input, label, pill } from "./ui";
import TruckLoader from "../../../../shared/components/TruckLoader";
import Avatar from "../../../../shared/components/avatar/Avatar";

export interface ResourceRow {
  id: Id;
  title: string;
  meta: string;
  searchText: string;
  eligible: boolean;
  reason: string | null;
  /** Set for people (drivers, agents): shows their photo or placeholder face. */
  person?: { name: string; seed: string; photoUrl?: string | null };
}

interface Props {
  rows: ResourceRow[];
  selectedId: Id | null;
  onSelect: (id: Id) => void;
  searchPlaceholder: string;
  forLabel: string;
  loading: boolean;
  emptyText: string;
}

function ResourceList({
  rows,
  selectedId,
  onSelect,
  searchPlaceholder,
  forLabel,
  loading,
  emptyText,
}: Props) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const visible = query
    ? rows.filter((r) => r.searchText.toLowerCase().includes(query))
    : rows;

  return (
    <div className="flex flex-col gap-3">
      <input
        type="search"
        className={input}
        placeholder={searchPlaceholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={label}>Available first</span>
        <span className="text-xs text-ink-3">{forLabel}</span>
      </div>

      {loading && <TruckLoader size="sm" label="Checking availability…" />}
      {!loading && visible.length === 0 && (
        <p className="rounded-2xl bg-subtle p-4 text-xs text-ink-3">
          {rows.length === 0 ? emptyText : "No matches for this search."}
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {visible.map((row) => {
          const selected = row.id === selectedId;
          return (
            <li
              key={row.id}
              className={`flex flex-col gap-3 rounded-2xl border p-3 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between ${
                selected
                  ? "border-brand bg-brand-soft"
                  : row.eligible
                    ? "border-line bg-surface hover:border-line-strong"
                    : "border-line bg-subtle opacity-60"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                {row.person && (
                  <Avatar
                    name={row.person.name}
                    seed={row.person.seed}
                    photoUrl={row.person.photoUrl}
                    size="md"
                  />
                )}
                <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{row.title}</p>
                  {row.eligible ? (
                    <span className={`${pill} bg-ok-bg text-ok`}>
                      Available
                    </span>
                  ) : (
                    <span className={`${pill} bg-warn-bg text-warn`}>
                      {row.reason}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-ink-3">{row.meta}</p>
                </div>
              </div>

              {row.eligible ? (
                <button
                  type="button"
                  onClick={() => onSelect(row.id)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-150 sm:w-32 ${
                    selected
                      ? "bg-brand text-white"
                      : "border border-brand bg-surface text-brand-ink hover:bg-brand-soft"
                  }`}
                >
                  {selected ? "Selected" : "Select"}
                </button>
              ) : (
                <span className="text-center text-xs text-ink-3 sm:w-32">
                  Cannot select
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ResourceList;
