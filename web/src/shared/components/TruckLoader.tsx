const sizes = { sm: 72, md: 120, lg: 176 } as const;

interface Props {
  /** What is loading, shown under the truck and read by screen readers. */
  label?: string;
  size?: keyof typeof sizes;
  className?: string;
}

/**
 * Delivery truck that drives in place while cargo fills the box.
 * Colours come from the theme tokens, so it matches light and dark mode.
 */
function TruckLoader({
  label = "Loading…",
  size = "md",
  className = "",
}: Props) {
  const width = sizes[size];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 py-6 ${className}`}
    >
      <svg
        width={width}
        height={(width * 64) / 120}
        viewBox="0 0 120 64"
        fill="none"
        aria-hidden="true"
      >
        {/* speed lines */}
        <g stroke="var(--nx-brand)" strokeWidth={4} strokeLinecap="round">
          <path className="nx-truck-speed" d="M6 22h14" />
          <path className="nx-truck-speed" d="M2 30h18" />
          <path className="nx-truck-speed" d="M8 38h12" />
        </g>

        <g className="nx-truck-body">
          {/* cargo box */}
          <rect
            x="28"
            y="10"
            width="52"
            height="34"
            rx="6"
            fill="var(--nx-surface)"
            stroke="var(--nx-brand)"
            strokeWidth={5}
          />
          <rect
            className="nx-truck-cargo"
            x="34"
            y="16"
            width="40"
            height="22"
            rx="2.5"
            fill="var(--nx-brand)"
            opacity={0.3}
          />
          {/* cab */}
          <path d="M82 20h13l11 13v11H82z" fill="var(--nx-brand)" />
          <path d="M87 25h6.5l7 8H87z" fill="var(--nx-surface)" />
          {/* chassis */}
          <path
            d="M28 46h78"
            stroke="var(--nx-brand)"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>

        {/* wheels */}
        {[44, 94].map((cx) => (
          <g key={cx} className="nx-truck-wheel">
            <circle cx={cx} cy="51" r="7.5" fill="var(--nx-ink)" />
            <circle cx={cx} cy="51" r="3" fill="var(--nx-surface)" />
            <rect
              x={cx - 0.9}
              y="44.5"
              width="1.8"
              height="4"
              rx="0.9"
              fill="var(--nx-surface)"
            />
          </g>
        ))}

        {/* road */}
        <path
          className="nx-truck-road"
          d="M0 61h120"
          stroke="var(--nx-line-strong)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="16 8"
        />
      </svg>

      {label && <p className="text-sm font-medium text-ink-3">{label}</p>}
    </div>
  );
}

export default TruckLoader;
