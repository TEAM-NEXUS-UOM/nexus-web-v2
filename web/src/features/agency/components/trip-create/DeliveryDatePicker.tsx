import { useState } from "react";
import { useDropdown } from "../../../../shared/hooks/useDropdown";
import { BOOKING_DAYS_AHEAD, addDays, toDateKey } from "./tripDetailsRules";
import { CalendarIcon, ChevronIcon } from "./icons";
import { dropdownPanel, fieldButton } from "./ui";

interface Props {
  value: string; // yyyy-mm-dd
  onChange: (date: string) => void;
  hasError: boolean;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAYS_PER_WEEK = 7;

const fromKey = (key: string) => new Date(`${key}T00:00:00`);

const longDate = (key: string) =>
  fromKey(key).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** The days shown for a month, starting on Monday, with blanks before the 1st. */
function monthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const blanks = (first.getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];
}

/** Date field with a calendar dropdown. Only days from today to the booking limit can be picked. */
function DeliveryDatePicker({ value, onChange, hasError }: Props) {
  const { open, ref, toggle, close } = useDropdown();
  const now = new Date();
  const today = toDateKey(now);
  const lastDay = toDateKey(addDays(now, BOOKING_DAYS_AHEAD));

  const shown = value ? fromKey(value) : now;
  const [view, setView] = useState({
    year: shown.getFullYear(),
    month: shown.getMonth(),
  });

  const firstOfView = new Date(view.year, view.month, 1);
  const canGoBack = toDateKey(firstOfView) > today.slice(0, 8) + "01";
  const canGoNext =
    toDateKey(new Date(view.year, view.month + 1, 1)) <= lastDay;

  const moveMonth = (step: number) => {
    const d = new Date(view.year, view.month + step, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const pick = (key: string) => {
    onChange(key);
    close();
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`${fieldButton} ${hasError ? "border-bad" : "border-line-strong"}`}
      >
        <CalendarIcon className="h-4 w-4 text-ink-3" />
        <span className={`flex-1 ${value ? "" : "text-ink-3"}`}>
          {value ? longDate(value) : "Select a date"}
        </span>
        {value === today && (
          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">
            Today
          </span>
        )}
        <ChevronIcon className="h-4 w-4 text-ink-3" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose delivery date"
          className={`${dropdownPanel} w-[19rem] p-3`}
        >
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              disabled={!canGoBack}
              onClick={() => moveMonth(-1)}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronIcon dir="left" />
            </button>
            <p className="text-sm font-semibold text-ink">
              {firstOfView.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              })}
            </p>
            <button
              type="button"
              aria-label="Next month"
              disabled={!canGoNext}
              onClick={() => moveMonth(1)}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronIcon dir="right" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1 text-[11px] font-medium text-ink-3">
                {d}
              </span>
            ))}

            {monthGrid(view.year, view.month).map((day, i) => {
              if (!day) return <span key={`blank-${i}`} />;
              const key = toDateKey(day);
              const disabled = key < today || key > lastDay;
              const selected = key === value;
              const isToday = key === today;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => pick(key)}
                  aria-pressed={selected}
                  className={`relative h-9 cursor-pointer rounded-xl text-sm tabular-nums transition-colors duration-100 disabled:cursor-not-allowed disabled:text-ink-3 disabled:opacity-40 ${
                    selected
                      ? "bg-brand font-semibold text-white"
                      : "text-ink hover:bg-subtle"
                  } ${isToday && !selected ? "font-semibold text-brand-ink" : ""}`}
                >
                  {day.getDate()}
                  {isToday && !selected && (
                    <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <p className="text-[11px] text-ink-3">
              Up to {BOOKING_DAYS_AHEAD} days ahead
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => pick(today)}
                className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-brand-ink hover:bg-brand-soft"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => pick(toDateKey(addDays(now, 1)))}
                className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-brand-ink hover:bg-brand-soft"
              >
                Tomorrow
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeliveryDatePicker;
