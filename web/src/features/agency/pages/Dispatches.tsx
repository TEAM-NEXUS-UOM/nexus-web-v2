import { useState } from "react";

type Status =
  "Pending review" | "Accepted" | "Received" | "Reschedule requested";

type Dispatch = {
  id: string;
  warehouse: string;
  arrival: string;
  products: string;
  status: Status;
};

const dispatches: Dispatch[] = [
  {
    id: "DSP-1048",
    warehouse: "Central WH",
    arrival: "18 Oct, 10:30 AM",
    products: "3 products / 240",
    status: "Pending review",
  },
  {
    id: "DSP-1047",
    warehouse: "Central WH",
    arrival: "18 Oct, 12:00 PM",
    products: "5 products / 320",
    status: "Pending review",
  },
  {
    id: "DSP-1046",
    warehouse: "Kelaniya WH",
    arrival: "18 Oct, 09:00 AM",
    products: "4 products / 180",
    status: "Accepted",
  },
  {
    id: "DSP-1045",
    warehouse: "Central WH",
    arrival: "17 Oct, 02:00 PM",
    products: "6 products / 410",
    status: "Received",
  },
  {
    id: "DSP-1044",
    warehouse: "Kelaniya WH",
    arrival: "17 Oct, 11:30 AM",
    products: "2 products / 150",
    status: "Reschedule requested",
  },
];

// Chip colours for each dispatch status (display only).
const statusChip: Record<Status, string> = {
  "Pending review": "bg-warn-bg text-warn",
  Accepted: "bg-info-bg text-info",
  Received: "bg-ok-bg text-ok",
  "Reschedule requested": "bg-bad-bg text-bad",
};

type Filter = "all" | "pending" | "accepted";

const filters: { key: Filter; label: string; count: number; style: string }[] =
  [
    {
      key: "all",
      label: "All dispatches",
      count: 18,
      style: "",
    },
    {
      key: "pending",
      label: "Pending review",
      count: 4,
      style: "",
    },
    {
      key: "accepted",
      label: "Accepted",
      count: 12,
      style: "",
    },
  ];

const TOTAL = 18;

function Dispatches() {
  const [filter, setFilter] = useState<Filter>("all");

  const visible = dispatches.filter((d) => {
    if (filter === "pending") return d.status === "Pending review";
    if (filter === "accepted") return d.status === "Accepted";
    return true;
  });

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Dispatches
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          Review incoming shipments from the warehouse and plan the next step.
        </p>
      </div>

      <section className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-2 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap gap-1">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`cursor-pointer rounded-full px-4 py-2 text-sm transition-colors duration-150 ${f.style} ${
                filter === f.key
                  ? "bg-brand font-semibold text-white"
                  : "text-ink-2 hover:bg-subtle hover:text-ink"
              }`}
            >
              {f.label}{" "}
              <span
                className={`ml-1 rounded-full px-1.5 text-xs tabular-nums ${filter === f.key ? "bg-white/20" : "bg-subtle text-ink-3"}`}
              >
                {f.count}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="w-full cursor-pointer rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
        >
          Review DSP-1048
        </button>
      </section>

      <section className="rounded-[22px] border border-line bg-surface p-5 md:p-6">
        <h2 className="mb-4 text-base font-bold text-ink md:text-lg">
          Incoming dispatches
        </h2>

        <div className="hidden grid-cols-4 gap-4 rounded-xl bg-subtle px-4 py-2.5 text-[11px] font-medium text-ink-2 md:grid">
          <span>Dispatch / warehouse</span>
          <span>Expected arrival</span>
          <span>Products / cartons</span>
          <span>Status</span>
        </div>

        <div className="mt-2 flex flex-col gap-2">
          {visible.map((d) => (
            <div
              key={d.id}
              className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-line px-4 py-3 transition-colors hover:bg-subtle text-sm md:grid-cols-4 md:items-center md:gap-y-0"
            >
              <p className="col-span-2 font-semibold text-ink md:col-span-1">
                {d.id} • {d.warehouse}
              </p>

              <div>
                <p className="text-[11px] text-ink-3 md:hidden">
                  Expected arrival
                </p>
                <p className="text-xs text-ink md:text-sm">{d.arrival}</p>
              </div>

              <div>
                <p className="text-[11px] text-ink-3 md:hidden">
                  Products / cartons
                </p>
                <p className="text-xs text-ink md:text-sm">{d.products}</p>
              </div>

              <div className="col-span-2 md:col-span-1">
                <p className="text-[11px] text-ink-3 md:hidden">Status</p>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusChip[d.status]}`}
                >
                  {d.status}
                </span>
              </div>
            </div>
          ))}

          {visible.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-3">
              No dispatches in this view.
            </p>
          )}
        </div>

        <p className="mt-3 text-xs text-ink-3">
          Showing {visible.length} of {TOTAL} dispatches
        </p>
      </section>
    </div>
  );
}

export default Dispatches;
