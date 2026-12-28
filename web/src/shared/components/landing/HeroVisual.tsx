import { useLoopProgress } from "../../hooks/useLoopProgress";
import FlowRoute from "./FlowRoute";

/** Ease in and out, so the lorry starts and stops gently. */
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Hero card: the delivery route with a lorry driving it on a loop. */
function HeroVisual() {
  const progress = ease(useLoopProgress(7000));

  return (
    <div className="relative rounded-[28px] border border-line bg-surface/90 p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.3)] backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">Today's flow</p>
        <span className="flex items-center gap-1.5 rounded-full bg-ok-bg px-2.5 py-0.5 text-[11px] font-semibold text-ok">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ok" />
          Live
        </span>
      </div>
      <div className="rounded-2xl bg-subtle p-2">
        <FlowRoute progress={progress} />
      </div>
    </div>
  );
}

export default HeroVisual;
