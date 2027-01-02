import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllAgencyOutlets } from "../../../shared/services/outletAllocationService";
import TruckLoader from "../../../shared/components/TruckLoader";
import OutletMap from "../components/map/OutletMap";
import { card, input, pill } from "../components/trip-create/ui";
import { plural } from "../utils/format";

function RetailOutlets() {
  const [search, setSearch] = useState("");

  const {
    data: outlets = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["agencyOutlets", "all"],
    queryFn: getAllAgencyOutlets,
  });

  const text = search.trim().toLowerCase();
  const visible = outlets.filter((o) =>
    `${o.name} ${o.outletCode} ${o.city} ${o.line1}`
      .toLowerCase()
      .includes(text),
  );

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Retail Outlets
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          Shops in your agency's delivery areas.
        </p>
      </div>

      {isLoading && <TruckLoader label="Loading outlets" />}
      {error && <p className="text-sm text-bad">{error.message}</p>}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className={card}>
            <input
              type="search"
              aria-label="Search outlets"
              placeholder="Search by name, code or area"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={input}
            />
            <p className="mt-3 text-xs text-ink-3">
              {plural(visible.length, "outlet")}
            </p>
            <ul className="mt-2 flex flex-col divide-y divide-line">
              {visible.map((o) => (
                <li
                  key={o.outletId}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{o.name}</p>
                    <p className="text-xs text-ink-3">
                      {" "}
                      {o.outletCode} • {o.city}
                    </p>

                    <p className="text-xs text-ink-2">
                      {o.line1 || "No address"} • {o.phone || "No phone"}
                    </p>
                  </div>
                  <span
                    className={`${pill} ${
                      o.status === "Active"
                        ? "bg-ok-bg text-ok"
                        : "bg-subtle text-ink-3"
                    }`}
                  >
                    {o.status === "Active" ? "open" : "Closed"}
                  </span>
                </li>
              ))}
            </ul>
            {visible.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-3">
              No outlets found.
            </p>
            )}
          </section>

          <section className={card}>
            <OutletMap
              points={visible.map((o) => ({
                id: o.outletId,
                name: o.name,
                detail: o.city,
                latitude: o.latitude,
                longitude: o.longitude,
                muted: o.status !== "Active",
              }))}
            />
          </section>
        </div>
      )}
    </div>
  );
}

export default RetailOutlets;
