import { useDropdown } from "../../../../shared/hooks/useDropdown";
import { ChevronIcon, CheckIcon } from "../../../agency/components/trip-create/icons";
import { dropdownPanel, fieldButton } from "../../../agency/components/trip-create/ui";
import { LOADING_BAYS } from "../../constants";

interface Props {
  value: string;
  onChange: (bay: string) => void;
  hasError: boolean;
}

/** Dropdown of the warehouse loading bays, shown as a grid so every bay is visible at once. */
function LoadingBayPicker({ value, onChange, hasError }: Props) {
  const { open, ref, toggle, close } = useDropdown();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${fieldButton} ${hasError ? "border-bad" : "border-line-strong"}`}
      >
        <span className="grid h-5 w-5 place-items-center rounded-md bg-brand-soft text-[10px] font-bold text-brand-ink">
          B
        </span>
        <span className={`flex-1 ${value ? "" : "text-ink-3"}`}>
          {value || "Select a loading bay"}
        </span>
        <ChevronIcon className="h-4 w-4 text-ink-3" />
      </button>

      {open && (
        <div className={`${dropdownPanel} w-full min-w-[14rem] p-3`}>
          <div role="listbox" aria-label="Loading bay" className="grid grid-cols-2 gap-1.5">
            {LOADING_BAYS.map((bay) => {
              const selected = bay === value;
              return (
                <button
                  key={bay}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(bay);
                    close();
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm tabular-nums transition-colors duration-100 ${
                    selected
                      ? "bg-brand-soft font-semibold text-brand-ink"
                      : "text-ink hover:bg-subtle"
                  }`}
                >
                  {bay}
                  {selected && <CheckIcon />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default LoadingBayPicker;
