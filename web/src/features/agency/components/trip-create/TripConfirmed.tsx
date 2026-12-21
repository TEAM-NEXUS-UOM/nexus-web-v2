import Avatar from "../../../../shared/components/avatar/Avatar";
import { formatUnits, vehicleTypeLabel } from "../../utils/format";
import { type ConfirmedPlan } from "./tripCreateState";
import { card, label, outlineBtn, pill, primaryBtn } from "./ui";

interface Props {
  plan: ConfirmedPlan;
  onMonitor: () => void;
  onBack: () => void;
}

const departureTime = (scheduledAt: string) =>
  new Date(scheduledAt).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

const departureDate = (scheduledAt: string) =>
  new Date(scheduledAt).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const sectionTitle = "text-xs font-semibold uppercase tracking-wide text-ink-3";

function TripConfirmed({ plan, onMonitor, onBack }: Props) {
  const { trip, stops, vehicle, driver, agent } = plan;
  const totalQty = stops.reduce((sum, s) => sum + s.totalQty, 0);

  const stats = [
    {
      title: "Departure",
      value: departureTime(trip.scheduledAt),
      note: departureDate(trip.scheduledAt),
    },
    { title: "Retail outlets", value: String(stops.length), note: "stops" },
    { title: "Stock", value: formatUnits(totalQty), note: "to deliver" },
  ];

  const team = [
    { title: "Driver", name: driver.fullName, seed: driver.driverId },
    { title: "Delivery agent", name: agent.fullName, seed: agent.userId },
  ];

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Delivery plan confirmed
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          The trip is saved and shared with {agent.fullName}.
        </p>
      </div>

      <section className={`${card} mx-auto w-full max-w-3xl`}>
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="nx-splash-in flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ok-bg text-ok ring-4 ring-ok-bg/60">
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 12 5 5L20 7" />
              </svg>
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-display text-xl font-bold tracking-tight text-ink md:text-2xl">
                {trip.tripName}
              </h2>
              <p className="text-sm text-ink-2">Your next delivery is ready.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-subtle px-2.5 py-1 font-mono text-xs font-semibold text-ink-2">
              {trip.tripCode}
            </span>
            <span className={`${pill} bg-ok-bg text-ok`}>Planned</span>
          </div>
        </div>

        {/* Key numbers */}
        <dl className="mt-6 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line">
          {stats.map((s) => (
            <div key={s.title} className="px-4 py-3">
              <dt className={label}>{s.title}</dt>
              <dd className="mt-0.5 font-display text-lg font-bold text-ink md:text-xl">
                {s.value}
              </dd>
              <dd className="text-xs text-ink-3">{s.note}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Team */}
          <div>
            <h3 className={sectionTitle}>Team</h3>
            <ul className="mt-3 flex flex-col gap-2">
              <li className="flex items-center gap-3 rounded-2xl bg-subtle p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand-ink">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
                    <circle cx="7" cy="17.5" r="1.5" />
                    <circle cx="17" cy="17.5" r="1.5" />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className={label}>Vehicle</p>
                  <p className="truncate text-sm font-medium text-ink">
                    {vehicle.regNo} · {vehicleTypeLabel[vehicle.vehicleType]}
                  </p>
                </div>
              </li>
              {team.map((p) => (
                <li
                  key={p.title}
                  className="flex items-center gap-3 rounded-2xl bg-subtle p-3"
                >
                  <Avatar name={p.name} seed={p.seed} />
                  <div className="min-w-0">
                    <p className={label}>{p.title}</p>
                    <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Stops */}
          <div>
            <h3 className={sectionTitle}>Stops</h3>
            <ol className="mt-3 flex flex-col gap-2">
              {stops.map((s, i) => (
                <li
                  key={s.allocation.outletAllocationId ?? s.outlet.outletId}
                  className="flex items-center gap-3 rounded-2xl border border-line p-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                    {s.outlet.name}
                  </p>
                  <span className="text-xs text-ink-2">{formatUnits(s.totalQty)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <button type="button" className={outlineBtn} onClick={onBack}>
            Back to overview
          </button>
          <button type="button" className={primaryBtn} onClick={onMonitor}>
            Monitor delivery
          </button>
        </div>
      </section>
    </div>
  );
}

export default TripConfirmed;
