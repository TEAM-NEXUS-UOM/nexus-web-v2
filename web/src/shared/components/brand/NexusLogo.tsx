// The Nexus mark: Madusha's "N" logo, two matching rounded strokes, each turned
// 180° from the other. It uses the text colour (currentColor), so it follows the
// theme wherever it is placed.

const STROKES = [
  "M340 765 L285 820 C265 840 245 858 210 858 C160 858 112 820 112 760 L112 210 C112 150 160 112 215 112 C250 112 275 130 300 155 L628 482",
  "M634 208 L689 153 C709 133 729 115 764 115 C814 115 862 153 862 213 L862 763 C862 823 814 861 759 861 C724 861 699 843 674 818 L346 491",
];

export function NexusMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="56 56 862 862"
      fill="none"
      stroke="currentColor"
      strokeWidth={80}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {STROKES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const sizes = {
  sm: { tile: "h-7 w-7 rounded-[9px]", mark: "h-5 w-5", word: "text-lg" },
  lg: { tile: "h-10 w-10 rounded-xl", mark: "h-7 w-7", word: "text-2xl" },
} as const;

interface Props {
  size?: keyof typeof sizes;
  /** Optional badge after the wordmark, e.g. the portal name. */
  badge?: string;
}

/** Mark on an accent tile, the "nexus" wordmark and an optional badge. */
function NexusLogo({ size = "sm", badge }: Props) {
  const s = sizes[size];
  return (
    <span className="flex items-center gap-2">
      <span className={`grid place-items-center bg-brand text-white ${s.tile}`}>
        <NexusMark className={s.mark} />
      </span>
      <span className={`font-display font-bold tracking-tight text-ink ${s.word}`}>
        nexus
      </span>
      {badge && (
        <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">
          {badge}
        </span>
      )}
    </span>
  );
}

export default NexusLogo;
