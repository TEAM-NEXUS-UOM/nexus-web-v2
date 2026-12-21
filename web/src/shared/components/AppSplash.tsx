import { useEffect, useState, type ReactNode } from "react";
import TruckLoader from "./TruckLoader";

const SPLASH_KEY = "nexus-splash-seen";
const MIN_VISIBLE_MS = 1100;
const FADE_MS = 400;

const alreadySeen = () => {
  try {
    return sessionStorage.getItem(SPLASH_KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * Shows the truck loader over the app on the first load of a browser session,
 * then fades it out. The app renders underneath the whole time.
 */
function AppSplash({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"show" | "fade" | "done">(() =>
    alreadySeen() ? "done" : "show",
  );

  useEffect(() => {
    if (phase !== "show") return;
    const fade = window.setTimeout(() => setPhase("fade"), MIN_VISIBLE_MS);
    const done = window.setTimeout(() => {
      setPhase("done");
      try {
        sessionStorage.setItem(SPLASH_KEY, "1");
      } catch {
        // ignore
      }
    }, MIN_VISIBLE_MS + FADE_MS);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
    };
  }, [phase]);

  return (
    <>
      {children}
      {phase !== "done" && (
        <div
          className={`nx-themed fixed inset-0 z-[100] grid place-items-center bg-canvas font-body transition-opacity duration-400 ease-out ${
            phase === "fade" ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div className="nx-splash-in flex flex-col items-center">
            <div className="mb-2 flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-brand text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m3 11 18-8-8 18-2-8z" />
                </svg>
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-ink">
                nexus
              </span>
            </div>
            <TruckLoader size="lg" label="Getting your deliveries ready…" />
          </div>
        </div>
      )}
    </>
  );
}

export default AppSplash;
