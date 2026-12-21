// Small stroke icons used by the trip-create fields.
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const CalendarIcon = ({ className = "h-4 w-4" }) => (
  <svg {...base} className={className}>
    <rect x="3" y="4.5" width="18" height="16" rx="3" />
    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
  </svg>
);

export const ClockIcon = ({ className = "h-4 w-4" }) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const PinIcon = ({ className = "h-4 w-4" }) => (
  <svg {...base} className={className}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export const ChevronIcon = ({ className = "h-4 w-4", dir = "down" }) => {
  const d = {
    down: "m6 9 6 6 6-6",
    left: "m15 6-6 6 6 6",
    right: "m9 6 6 6-6 6",
  }[dir as "down" | "left" | "right"];
  return (
    <svg {...base} className={className}>
      <path d={d} />
    </svg>
  );
};

export const CheckIcon = ({ className = "h-3.5 w-3.5" }) => (
  <svg {...base} strokeWidth={3} className={className}>
    <path d="m5 12 5 5L20 7" />
  </svg>
);
