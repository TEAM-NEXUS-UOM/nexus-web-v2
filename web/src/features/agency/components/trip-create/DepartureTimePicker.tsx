import { useEffect, useRef } from "react";
import { useDropdown } from "../../../../shared/hooks/useDropdown";
import {
  FIRST_DEPARTURE_HOUR,
  LAST_DEPARTURE_HOUR,
  departureSlots,
  isSlotPast,
} from "./tripDetailsRules";
import { CheckIcon, ChevronIcon, ClockIcon } from "./icons";
import { dropdownPanel, fieldButton } from "./ui";

interface Props {
  date: string;
  value: string; // HH:mm
  onChange: (time: string) => void;
  hasError: boolean;
}

const NOON = "12:00";

const toLabel = (time: string) =>
  new Date(`2000-01-01T${time}:00`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

const hourLabel = (hour: number) => toLabel(`${String(hour).padStart(2, "0")}:00`);

/** Time field with a scrolling list of departure slots. Slots that are too soon are disabled. */
function DepartureTimePicker({ date, value, onChange, hasError }: Props) {
  const { open, ref, toggle, close } = useDropdown();
  const listRef = useRef<HTMLDivElement>(null);
  const now = new Date();
  const slots = departureSlots();
  const firstFree = slots.find((s) => !date || !isSlotPast(date, s, now));

  // Bring the chosen (or first free) slot into view when the list opens.
  useEffect(() => {
    if (!open || !listRef.current) return;
    const target = listRef.current.querySelector<HTMLElement>(
      `[data-slot="${value || firstFree}"]`,
    );
    target?.scrollIntoView({ block: "center" });
  }, [open, value, firstFree]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${fieldButton} ${hasError ? "border-bad" : "border-line-strong"}`}
      >
        <ClockIcon className="h-4 w-4 text-ink-3" />
        <span className={`flex-1 tabular-nums ${value ? "" : "text-ink-3"}`}>
          {value ? toLabel(value) : "Select a time"}
        </span>
        <ChevronIcon className="h-4 w-4 text-ink-3" />
      </button>

      {open && (
        <div className={`${dropdownPanel} w-full min-w-[14rem]`}>
          <p className="px-2 pb-2 pt-1 text-[11px] text-ink-3">
            Departures {hourLabel(FIRST_DEPARTURE_HOUR)} –{" "}
            {hourLabel(LAST_DEPARTURE_HOUR)}
          </p>
          <div
            ref={listRef}
            role="listbox"
            aria-label="Departure time"
            className="max-h-64 overflow-y-auto pr-1"
          >
            {slots.map((slot) => {
              const past = !!date && isSlotPast(date, slot, now);
              const selected = slot === value;
              const startsAfternoon = slot === NOON;
              return (
                <div key={slot}>
                  {startsAfternoon && (
                    <div className="my-1 border-t border-line" />
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    data-slot={slot}
                    disabled={past}
                    onClick={() => {
                      onChange(slot);
                      close();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm tabular-nums transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-40 ${
                      selected
                        ? "bg-brand-soft font-semibold text-brand-ink"
                        : "text-ink hover:bg-subtle"
                    }`}
                  >
                    {toLabel(slot)}
                    {selected && <CheckIcon />}
                    {past && <span className="text-[11px] text-ink-3">Too soon</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default DepartureTimePicker;
