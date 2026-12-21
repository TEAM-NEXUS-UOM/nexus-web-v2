// Tailwind class names shared by pages in every portal, so they all look the same.
// Colours come from the theme tokens (bg-surface, text-ink, brand, …) in index.css.

export const pageTitle =
  "font-display text-[28px] font-bold leading-tight tracking-tight text-ink md:text-[34px]";

export const pageSubtitle = "mt-1 text-xs text-ink-2 md:text-sm";

export const card = "rounded-[22px] border border-line bg-surface p-5 md:p-6";

export const cardTitle = "text-base font-bold text-ink md:text-lg";

export const primaryBtn =
  "cursor-pointer rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50";

export const outlineBtn =
  "cursor-pointer rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50";

export const label = "text-xs font-medium text-ink-3";

export const input =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-sm text-ink placeholder:text-ink-3 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15";

export const pill = "inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold";

export const errorBox = "rounded-2xl bg-bad-bg px-4 py-3 text-sm text-bad";

export const successBox = "rounded-2xl bg-ok-bg px-4 py-3 text-sm text-ok";

export const emptyBox =
  "rounded-2xl border border-dashed border-line-strong bg-subtle px-5 py-8 text-center text-sm text-ink-3";

export const errorText = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;
