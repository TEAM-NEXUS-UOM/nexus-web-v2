import { useEffect, useState } from "react";

/**
 * A value that runs from 0 to 1 over `durationMs`, rests briefly, then starts again.
 * Stays at 1 for people who ask for reduced motion.
 */
export function useLoopProgress(durationMs: number, pauseMs = 1200): number {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [progress, setProgress] = useState(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) % (durationMs + pauseMs);
      setProgress(Math.min(1, t / durationMs));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [durationMs, pauseMs, reduced]);

  return progress;
}
