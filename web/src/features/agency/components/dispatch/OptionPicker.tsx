import type { ReactNode } from "react";
import { useDropdown } from "../../../../shared/hooks/useDropdown";
import { CheckIcon, ChevronIcon } from "../trip-create/icons";
import { dropdownPanel, fieldButton } from "../trip-create/ui";

export interface PickerOption {
  id: string;
  label: string;
  /** Second line, e.g. a licence number or capacity. */
  meta?: string;
  /** Shown before the label, e.g. an avatar. */
  leading?: ReactNode;
}

interface Props {
  options: PickerOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder: string;
  emptyText: string;
  isLoading?: boolean;
  hasError?: boolean;
  /** Icon shown in the field when nothing is chosen. */
  icon?: ReactNode;
}

/** A themed single-choice dropdown with an optional picture and a detail line per option. */
function OptionPicker({
  options,
  value,
  onChange,
  placeholder,
  emptyText,
  isLoading = false,
  hasError = false,
  icon,
}: Props) {
  const { open, ref, toggle, close } = useDropdown();
  const chosen = options.find((o) => o.id === value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        disabled={isLoading}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${fieldButton} disabled:cursor-wait disabled:opacity-60 ${hasError ? "border-bad" : "border-line-strong"}`}
      >
        {chosen?.leading ?? icon}
        <span className={`flex-1 truncate ${chosen ? "" : "text-ink-3"}`}>
          {isLoading ? "Loading…" : (chosen?.label ?? placeholder)}
        </span>
        <ChevronIcon className="h-4 w-4 text-ink-3" />
      </button>

      {open && (
        <div className={`${dropdownPanel} w-full min-w-[15rem]`}>
          <div role="listbox" className="max-h-64 overflow-y-auto pr-1">
            {options.length === 0 && (
              <p className="px-3 py-2 text-xs text-ink-3">{emptyText}</p>
            )}
            {options.map((option) => {
              const selected = option.id === value;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(option.id);
                    close();
                  }}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-100 ${
                    selected ? "bg-brand-soft" : "hover:bg-subtle"
                  }`}
                >
                  {option.leading}
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-sm ${selected ? "font-semibold text-brand-ink" : "text-ink"}`}
                    >
                      {option.label}
                    </span>
                    {option.meta && (
                      <span className="block truncate text-xs text-ink-3">
                        {option.meta}
                      </span>
                    )}
                  </span>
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

export default OptionPicker;
