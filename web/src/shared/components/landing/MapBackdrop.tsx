// Background art for the public pages: a city map drawn in lines (highways,
// streets, a river and outlet points). It uses currentColor, so the parent sets
// its colour and opacity, and it sits behind the content (pointer-events-none).

const HIGHWAYS = [
  "M-20 420 C180 380 260 250 430 240 C600 230 660 360 820 350 C980 340 1060 200 1220 170",
  "M260 -20 C300 120 250 240 300 360 C350 480 520 520 560 620",
  "M820 -20 C780 120 860 220 900 320 C940 420 900 520 960 620",
];

const STREETS = [
  "M0 120 L1200 80", "M0 200 L1200 170", "M0 300 L1200 280", "M0 520 L1200 500",
  "M120 0 L90 600", "M420 0 L460 600", "M620 0 L600 600", "M1040 0 L1080 600",
  "M700 0 L760 600", "M180 0 L220 600", "M520 0 L500 600", "M960 0 L940 600",
];

const RIVER = "M-20 560 C160 520 300 600 480 560 C660 520 760 600 940 570 C1060 550 1140 520 1220 540";

const POINTS = [
  [300, 360], [430, 240], [820, 350], [900, 320], [600, 196], [180, 405], [1050, 185], [700, 515],
];

function MapBackdrop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={RIVER} strokeWidth={26} strokeLinecap="round" opacity={0.5} />
      <g strokeWidth={1.2}>
        {STREETS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g strokeWidth={7} strokeLinecap="round">
        {HIGHWAYS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="currentColor" stroke="none">
        {POINTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={7} />
        ))}
      </g>
    </svg>
  );
}

export default MapBackdrop;
