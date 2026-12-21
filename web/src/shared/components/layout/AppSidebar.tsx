import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth, LOGIN_PATH } from "../auth";
import ThemeToggle from "../../theme/ThemeToggle";
import { NavIcon } from "./navIcons";
import type { PortalConfig } from "./types";

const linkBase =
  "flex items-center gap-3 whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const initials = (text: string) =>
  text
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

function Logo({ portal }: { portal: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-brand text-white">
        <svg
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m3 11 18-8-8 18-2-8z" />
        </svg>
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-ink">
        nexus
      </span>
      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink">
        {portal}
      </span>
    </span>
  );
}

/** Sidebar shared by every portal: logo, workspace card, navigation and sign out. */
function AppSidebar({ portal }: { portal: PortalConfig }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const sidebarId = `${portal.name.toLowerCase()}-sidebar`;

  // On small screens the sidebar is a drawer: Escape closes it and the page stops scrolling.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const signOut = () => {
    setOpen(false);
    logout();
    navigate(LOGIN_PATH, { replace: true });
  };

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <Logo portal={portal.name} />
        <div className="flex items-center gap-1.5">
          {portal.themeable && <ThemeToggle />}
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls={sidebarId}
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-subtle"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id={sidebarId}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-line bg-surface px-3 py-5 shadow-xl transition-transform duration-300 ease-[cubic-bezier(.2,.9,.25,1)] ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:shadow-none`}
      >
        <div className="mb-5 flex items-center justify-between px-2">
          <Logo portal={portal.name} />
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setOpen(false)}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-subtle lg:hidden"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="mx-1 mb-5 flex items-center gap-3 rounded-2xl bg-subtle px-3 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-ink">
            {initials(portal.workspace.title)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {portal.workspace.title}
            </p>
            <p className="truncate text-xs text-ink-3">
              {portal.workspace.subtitle}
            </p>
          </div>
        </div>

        <nav aria-label={portal.name} className="flex flex-col gap-0.5">
          {portal.nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${linkBase} ${
                  isActive
                    ? "bg-brand font-semibold text-white"
                    : "text-ink-2 hover:bg-subtle hover:text-ink"
                }`
              }
            >
              <NavIcon name={item.icon} />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-line pt-3">
          <button
            type="button"
            onClick={signOut}
            className={`${linkBase} w-full cursor-pointer text-left text-ink-2 hover:bg-bad-bg hover:text-bad`}
          >
            <NavIcon name="signOut" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;
