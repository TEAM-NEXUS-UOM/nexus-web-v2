import { useEffect, useState, type RefObject } from "react";

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * How far the page has scrolled through a tall section, 0 at its top to 1 at its end.
 * Gives 1 when the section is not taller than the screen (e.g. the mobile layout).
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      setProgress(scrollable <= 0 ? 1 : clamp(-rect.top / scrollable));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref]);

  return progress;
}
