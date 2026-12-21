import { type WizardStep } from "./tripCreateState";

const steps: { step: WizardStep; label: string }[] = [
  { step: "DETAILS", label: "Trip details" },
  { step: "RESOURCES", label: "Vehicle & team" },
  { step: "ROUTE", label: "Route & confirmation" },
];

function StepBar({ current }: { current: WizardStep }) {
  const currentIndex = steps.findIndex((s) => s.step === current);

  return (
    <ol className="flex flex-col gap-2 rounded-[22px] border border-line bg-surface p-2 sm:flex-row sm:gap-1">
      {steps.map(({ step, label }, index) => {
        const active = step === current;
        const done = index < currentIndex;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={`flex flex-1 items-center gap-3 rounded-2xl px-4 py-2.5 text-sm transition-colors duration-300 ${
              active
                ? "bg-brand-soft font-semibold text-brand-ink"
                : done
                  ? "text-ink"
                  : "text-ink-3"
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-300 ${
                active
                  ? "bg-brand text-white"
                  : done
                    ? "bg-ok-bg text-ok"
                    : "bg-subtle text-ink-3"
              }`}
            >
              {done ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m5 12 5 5L20 7" />
                </svg>
              ) : (
                index + 1
              )}
            </span>
            {label}
            {done && <span className="sr-only">(done)</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default StepBar;
