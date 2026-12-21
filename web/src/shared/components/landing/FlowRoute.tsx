import { useEffect, useRef, useState } from "react";
import { NavIcon, type NavIconName } from "../layout/navIcons";

interface Stop {
  icon: NavIconName;
  label: string;
  /** Position inside the 400 × 300 drawing. */
  x: number;
  y: number;
  /** Where the name sits, so the road never runs over it. */
  labelAbove?: boolean;
}

const STOPS: Stop[] = [
  { icon: "factory", label: "Manufacturer", x: 49, y: 250 },
  { icon: "warehouse", label: "Warehouse", x: 156, y: 65, labelAbove: true },
  { icon: "truck", label: "Agency", x: 211, y: 150 },
  { icon: "store", label: "Outlets", x: 348, y: 55, labelAbove: true },
];

// The route follows the Nexus "N", slanted about 25° to the right: up the left side,
// down the diagonal and up the right side, with soft rounded bends at each turn.
const ROUTE =
  "M49 250 L115 110 C137 62 177 48 187 78 L226 194 C236 224 276 210 299 160 L348 55";

const OUTLET_DOTS = [
  { x: 380, y: 42 },
  { x: 363, y: 96 },
  { x: 316, y: 34 },
];

/** How far along the route (0–1) each stop sits, found from the drawn path. */
function stopFractions(path: SVGPathElement): number[] {
  const total = path.getTotalLength();
  const samples = 240;
  return STOPS.map((stop) => {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= samples; i++) {
      const p = path.getPointAtLength((total * i) / samples);
      const dist = (p.x - stop.x) ** 2 + (p.y - stop.y) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = i / samples;
      }
    }
    return best;
  });
}

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

interface Props {
  /** How far the lorry has driven, 0 (start) to 1 (outlets). */
  progress: number;
}

/** The delivery flow drawn as a route: the road fills and a lorry moves as progress grows. */
function FlowRoute({ progress }: Props) {
  const pathRef = useRef<SVGPathElement>(null);
  const [fractions, setFractions] = useState<number[]>([0, 0.33, 0.66, 1]);
  const [lorry, setLorry] = useState({ x: STOPS[0].x, y: STOPS[0].y });

  useEffect(() => {
    if (pathRef.current) setFractions(stopFractions(pathRef.current));
  }, []);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const p = path.getPointAtLength(path.getTotalLength() * progress);
    setLorry({ x: p.x, y: p.y });
  }, [progress]);

  return (
    <div className="relative aspect-[4/3] w-full">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <path ref={pathRef} d={ROUTE} className="stroke-line-strong" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path
          d={ROUTE}
          pathLength={1}
          className="stroke-brand"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 1"
          strokeDashoffset={1 - progress}
        />
      </svg>

      {OUTLET_DOTS.map((d) => (
        <span
          key={`${d.x}-${d.y}`}
          className={`absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ${
            progress >= 0.98 ? "opacity-100" : "opacity-30"
          }`}
          style={{ left: pct(d.x, 400), top: pct(d.y, 300) }}
        >
          {progress >= 0.98 && <span className="nx-beacon-ring absolute inset-0 rounded-full bg-brand/40" />}
          <span className="relative block h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-surface" />
        </span>
      ))}

      {STOPS.map((stop, i) => {
        const reached = progress >= fractions[i] - 0.01;
        return (
          <div
            key={stop.label}
            className={`absolute z-20 flex -translate-x-1/2 items-center gap-1 ${
              stop.labelAbove
                ? "-translate-y-[calc(100%-1.25rem)] flex-col-reverse"
                : "-translate-y-5 flex-col"
            }`}
            style={{ left: pct(stop.x, 400), top: pct(stop.y, 300) }}
          >
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl shadow-sm ring-1 transition-colors duration-300 [&_svg]:h-5 [&_svg]:w-5 ${
                reached ? "bg-brand text-white ring-brand" : "bg-surface text-ink-3 ring-line"
              }`}
            >
              <NavIcon name={stop.icon} />
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 transition-colors duration-300 ${
                reached ? "bg-surface text-ink ring-line-strong" : "bg-surface text-ink-3 ring-line"
              }`}
            >
              {stop.label}
            </span>
          </div>
        );
      })}

      {/* The lorry */}
      <span
        className="absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-navy text-white shadow-lg ring-2 ring-surface [&_svg]:h-4 [&_svg]:w-4"
        style={{ left: pct(lorry.x, 400), top: pct(lorry.y, 300) }}
      >
        <NavIcon name="truck" />
      </span>
    </div>
  );
}

export default FlowRoute;
