import { Link } from "react-router-dom";
import NexusLogo from "../components/brand/NexusLogo";
import HeroVisual from "../components/landing/HeroVisual";
import { PORTALS } from "../components/landing/content";
import MapBackdrop from "../components/landing/MapBackdrop";
import ScrollFlow from "../components/landing/ScrollFlow";
import { NavIcon } from "../components/layout/navIcons";
import SiteFooter from "../components/layout/SiteFooter";
import { LOGIN_PATH, getHomePath, useAuth } from "../components/auth";
import { outlineBtn, primaryBtn } from "../components/ui/styles";
import ThemeToggle from "../theme/ThemeToggle";

const container = "mx-auto w-full max-w-6xl px-6 md:px-10";
const eyebrow =
  "text-xs font-semibold uppercase tracking-[0.14em] text-brand-ink";
const sectionTitle =
  "mt-2 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl";
const iconTile =
  "grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink [&_svg]:h-5 [&_svg]:w-5";

/** Public page before sign-in: what Nexus does, with a way into the portals. */
function LandingPage() {
  const { user } = useAuth();
  const startPath = user ? getHomePath(user.role) : LOGIN_PATH;
  const startLabel = user ? "Open your workspace" : "Sign in";

  return (
    <div className="nx-themed flex min-h-dvh flex-col bg-canvas font-body text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur">
        <div className={`${container} flex h-16 items-center justify-between`}>
          <NexusLogo />
          <nav className="flex items-center gap-2 md:gap-6">
            <a
              href="#flow"
              className="hidden text-sm font-medium text-ink-2 hover:text-ink md:block"
            >
              How it works
            </a>
            <a
              href="#portals"
              className="hidden text-sm font-medium text-ink-2 hover:text-ink md:block"
            >
              Portals
            </a>
            <ThemeToggle />
            <Link to={startPath} className={primaryBtn}>
              {startLabel}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <div className="relative isolate overflow-hidden">
          <MapBackdrop className="-z-10 text-brand opacity-[0.09] [mask-image:radial-gradient(ellipse_at_70%_40%,black_20%,transparent_75%)]" />
          <section
            className={`${container} grid items-center gap-10 py-14 md:py-24 lg:grid-cols-[1.05fr_1fr]`}
          >
            <div className="nx-page-in">
              <p className={eyebrow}>
                Smart Logistics &amp; Delivery Operations
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                From the factory to every shelf, in one flow.
              </h1>
              <p className="mt-5 max-w-xl text-base text-ink-2 md:text-lg">
                Nexus connects manufacturers, warehouses and distribution
                agencies. Every shipment, pickup and delivery is tracked from
                one place.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={startPath} className={`${primaryBtn} px-6 py-3`}>
                  {startLabel}
                </Link>
                <a href="#flow" className={`${outlineBtn} px-6 py-3`}>
                  See how it works
                </a>
              </div>
            </div>
            <HeroVisual />
          </section>
        </div>

        <ScrollFlow />

        {/* Portals */}
        <section
          id="portals"
          className={`${container} scroll-mt-20 py-16 md:py-20`}
        >
          <p className={eyebrow}>Portals</p>
          <h2 className={sectionTitle}>A workspace for every role.</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PORTALS.map((p) => (
              <article
                key={p.title}
                className="flex flex-col rounded-[22px] border border-line bg-surface p-5"
              >
                <span className={iconTile}>
                  <NavIcon name={p.icon} />
                </span>
                <h3 className="mt-4 text-base font-bold text-ink">{p.title}</h3>
                <p className="text-xs font-medium text-ink-3">{p.who}</p>
                <ul className="mt-4 flex flex-col gap-2">
                  {p.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm text-ink-2"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default LandingPage;
