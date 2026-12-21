import { formatUnits, plural, vehicleTypeLabel } from "../../utils/format";
import { type ConfirmedPlan } from "./tripCreateState";
import { card, label, outlineBtn, primaryBtn } from "./ui";

interface Props {
  plan: ConfirmedPlan;
  onMonitor: () => void;
  onBack: () => void;
}

const departure = (scheduledAt: string) =>
  new Date(scheduledAt).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

function TripConfirmed({ plan, onMonitor, onBack }: Props) {
  const { trip, stops, vehicle, driver, agent } = plan;
  const totalQty = stops.reduce((sum, s) => sum + s.totalQty, 0);

  const resources = [
    {
      title: "Vehicle",
      value: `${vehicle.regNo} • ${vehicleTypeLabel[vehicle.vehicleType]}`,
    },
    { title: "Driver", value: driver.fullName },
    { title: "Delivery agent", value: agent.fullName },
  ];

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div>
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]">
          Delivery plan confirmed
        </h1>
        <p className="mt-1 text-xs text-ink-2 md:text-sm">
          {trip.tripCode} • {trip.tripName} • Ready for your team
        </p>
      </div>

      <section className={`${card} mx-auto w-full max-w-2xl text-center`}>
        <span className="nx-splash-in mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ok-bg text-ok ring-8 ring-ok-bg/50">
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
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
        <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink">
          Your next delivery is ready.
        </h2>
        <p className="mt-1 text-sm text-ink-2">
          The trip, stock allocation and route have been shared with the
          assigned delivery agent.
        </p>

        <dl className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {resources.map((r) => (
            <div key={r.title} className="rounded-2xl bg-subtle p-3">
              <dt className={label}>{r.title}</dt>
              <dd className="text-sm font-medium text-ink">{r.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-xs text-ink-2">
          {plural(stops.length, "retail outlet")} • {formatUnits(totalQty)} •
          Departure {departure(trip.scheduledAt)}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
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
