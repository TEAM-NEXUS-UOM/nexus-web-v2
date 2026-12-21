// Tailwind class names shared by the trip-create components (same look as Dashboard.tsx).
export const card = "rounded-[22px] border border-line bg-surface p-5 md:p-6";

export const primaryBtn =
  "cursor-pointer rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50";

export const outlineBtn =
  "cursor-pointer rounded-full border border-line-strong bg-surface px-6 py-2.5 text-sm font-semibold text-ink transition-[background-color,transform] duration-150 hover:bg-subtle active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50";

export const linkBtn =
  "cursor-pointer text-xs font-semibold text-brand-ink underline-offset-4 hover:underline";

export const label = "text-xs font-medium text-ink-3";

export const input =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-sm text-ink placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 [color-scheme:inherit]";

export const pill =
  "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold";

// Button that looks like an input and opens a dropdown panel.
export const fieldButton =
  "flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border bg-surface px-3.5 text-left text-sm text-ink transition-[border-color,box-shadow] duration-150 hover:border-ink-3 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

// Floating panel under a field.
export const dropdownPanel =
  "absolute left-0 z-30 mt-2 rounded-2xl border border-line bg-surface p-2 shadow-[0_12px_32px_-8px_rgba(16,24,40,0.25)]";
