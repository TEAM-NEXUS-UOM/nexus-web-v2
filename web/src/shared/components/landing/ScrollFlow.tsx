import { useRef } from "react";
import { useScrollProgress } from "../../hooks/useScrollProgress";
import { NavIcon } from "../layout/navIcons";
import { FLOW_STEPS } from "./content";
import FlowRoute from "./FlowRoute";

const STEP_COUNT = FLOW_STEPS.length;

/**
 * "How it works": on large screens the section stays pinned while you scroll,
 * the lorry drives the route and each step lights up in turn. On small screens
 * it is a plain list of the four steps.
 */
function ScrollFlow() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrolled = useScrollProgress(sectionRef);
  // The drive finishes a little before the section ends, so the last stop stays lit for a moment.
  const progress = Math.min(1, scrolled / 0.85);
  const active = Math.min(STEP_COUNT - 1, Math.floor(progress * STEP_COUNT));

  const goToStep = (index: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (scrollable * 0.85 * (index + 0.5)) / STEP_COUNT, behavior: "smooth" });
  };

  return (
    <section id="flow" ref={sectionRef} className="relative scroll-mt-16 border-y border-line bg-surface lg:h-[320vh]">
      <div className="lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:items-center">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 md:px-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:py-0">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink">How it works</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
              Four teams, one shipment.
            </h2>

            <ol className="relative mt-8 flex flex-col gap-1">
              {/* Progress rail */}
              <span className="absolute bottom-8 left-[31px] top-8 z-[1] hidden w-0.5 rounded bg-line lg:block" />
              <span
                className="absolute left-[31px] top-8 z-[1] hidden w-0.5 rounded bg-brand transition-[height] duration-150 lg:block"
                style={{ height: `calc((100% - 4rem) * ${progress})` }}
              />
              {FLOW_STEPS.map((step, i) => {
                const isActive = i === active;
                const isDone = i < active;
                return (
                  <li key={step.title}>
                    <button
                      type="button"
                      onClick={() => goToStep(i)}
                      className={`group flex w-full cursor-pointer items-start gap-4 rounded-2xl p-2 text-left transition-colors duration-300 lg:p-3 ${
                        isActive ? "bg-canvas" : ""
                      }`}
                    >
                      <span
                        className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full ring-4 transition-colors duration-300 [&_svg]:h-5 [&_svg]:w-5 ${
                          isActive ? "ring-canvas" : "ring-surface"
                        } ${
                          isActive || isDone ? "bg-brand text-white" : "bg-subtle text-ink-3"
                        }`}
                      >
                        <NavIcon name={step.icon} />
                      </span>
                      <span
                        className={`transition-opacity duration-300 ${
                          isActive ? "" : "lg:opacity-45 lg:group-hover:opacity-80"
                        }`}
                      >
                        <span className="block text-xs font-semibold text-ink-3">Step {i + 1}</span>
                        <span className="block text-base font-bold text-ink">{step.title}</span>
                        <span className="mt-0.5 block text-sm text-ink-2">{step.text}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="hidden rounded-[28px] border border-line bg-canvas p-4 lg:block">
            <FlowRoute progress={progress} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default ScrollFlow;
