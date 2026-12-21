import { Link } from "react-router-dom";
import { NexusMark } from "../brand/NexusLogo";
import MapBackdrop from "../landing/MapBackdrop";
import { LOGIN_PATH } from "../auth";

const heading = "text-xs font-semibold uppercase tracking-[0.14em] text-white/50";
const linkClass = "text-sm text-white/75 transition-colors hover:text-white";

interface Props {
  /** Show the "Ready for today's deliveries?" sign-in band. Off on the sign-in page itself. */
  showCta?: boolean;
}

/** Footer for the public pages (landing and sign-in). */
function SiteFooter({ showCta = true }: Props) {
  return (
    <footer className="relative isolate overflow-hidden bg-navy text-white">
      <MapBackdrop className="-z-10 text-white opacity-[0.03]" />

      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        {showCta && (
          <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 py-14 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
                Ready for today's deliveries?
              </h2>
              <p className="mt-2 text-sm text-white/65">
                Sign in with your Nexus account to open your workspace.
              </p>
            </div>
            <Link
              to={LOGIN_PATH}
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-navy transition-transform hover:scale-[1.02] active:scale-[.98]"
            >
              Sign in
            </Link>
          </div>
        )}

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <span className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-white text-navy">
                <NexusMark className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight">nexus</span>
            </span>
            <p className="mt-4 max-w-xs text-sm text-white/65">
              Smart Logistics &amp; Delivery Operations Platform. One connected
              flow from the factory to every retail outlet.
            </p>
          </div>

          <nav aria-label="Platform">
            <h3 className={heading}>Platform</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              <li><a href="/#flow" className={linkClass}>How it works</a></li>
              <li><a href="/#portals" className={linkClass}>Portals</a></li>
              <li><Link to={LOGIN_PATH} className={linkClass}>Sign in</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className={heading}>Portals</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-white/75">
              <li>Manufacturer</li>
              <li>Warehouse</li>
              <li>Agency</li>
              <li>Delivery agent app</li>
            </ul>
          </div>

          <div>
            <h3 className={heading}>Project</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-white/75">
              <li>IN2901 Software Project</li>
              <li>Team Nexus</li>
              <li>University of Moratuwa</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Large faded wordmark */}
      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center font-display text-[22vw] font-bold leading-[0.75] tracking-tighter text-white/[0.04]"
      >
        nexus
      </p>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-2 px-6 py-5 text-xs text-white/50 sm:flex-row md:px-10">
          <p>© {new Date().getFullYear()} Team Nexus. Built for IN2901.</p>
          <p>Spring Boot · PostgreSQL · React</p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
