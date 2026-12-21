import { useEffect, useState, type ReactNode } from "react";
import TruckLoader from "./TruckLoader";
import NexusLogo from "./brand/NexusLogo";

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
            <div className="mb-2">
              <NexusLogo size="lg" />
            </div>
            <TruckLoader size="lg" label="Getting your deliveries ready…" />
          </div>
        </div>
      )}
    </>
  );
}

export default AppSplash;
