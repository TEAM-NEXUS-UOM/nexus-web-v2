import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth, LOGIN_PATH } from "../../../shared/components/auth";
import ThemeToggle from "../../../shared/theme/ThemeToggle";

// 16px outline icons (Lucide style, 2px stroke).
const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const icons: Record<string, ReactNode> = {
  "/agency/dashboard": (
    <Icon>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </Icon>
  ),
  "/agency/dispatches": (
    <Icon>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9" />
    </Icon>
  ),
  "/agency/inventory": (
    <Icon>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </Icon>
  ),
  "/agency/trips": (
    <Icon>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </Icon>
  ),
  "/agency/monitoring": (
    <Icon>
      <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />
    </Icon>
  ),
  "/agency/fleet": (
    <Icon>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6" />
    </Icon>
  ),
  "/agency/outlets": (
    <Icon>
      <path d="M4 9h16l-1-5H5zM5 9v11h14V9M9 20v-6h6v6" />
    </Icon>
  ),
  "/agency/orders": (
    <Icon>
      <path d="M7 3h10l2 3v15H5V6zM9 10h6M9 14h6M9 18h3" />
    </Icon>
  ),
  "/agency/settings": (
    <Icon>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </Icon>
  ),
};

const navItems = [
  { label: "Overview", to: "/agency/dashboard" },
  { label: "Dispatches", to: "/agency/dispatches" },
  { label: "Inventory & allocation", to: "/agency/inventory" },
  { label: "Delivery trips", to: "/agency/trips" },
  { label: "Live monitoring", to: "/agency/monitoring" },
  { label: "Fleet & team", to: "/agency/fleet" },
  { label: "Retail outlets", to: "/agency/outlets" },
  { label: "Order summaries", to: "/agency/orders" },
  { label: "Agency settings", to: "/agency/settings" },
];

const linkBase =
  "flex items-center gap-3 whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const Logo = () => (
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
      Agency
    </span>
  </span>
);

function SideNavBar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();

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

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <Logo />
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="agency-sidebar"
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
        id="agency-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-line bg-surface px-3 py-5 shadow-xl transition-transform duration-300 ease-[cubic-bezier(.2,.9,.25,1)] ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:shadow-none`}
      >
        <div className="mb-5 flex items-center justify-between px-2">
          <Logo />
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
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="mx-1 mb-5 flex items-center gap-3 rounded-2xl bg-subtle px-3 py-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-ink">
            CD
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              Colombo Distribution
            </p>
            <p className="text-xs text-ink-3">Western Province</p>
          </div>
        </div>

        <nav aria-label="Agency" className="flex flex-col gap-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${linkBase} ${
                  isActive
                    ? "bg-brand font-semibold text-white"
                    : "text-ink-2 hover:bg-subtle hover:text-ink"
                }`
              }
            >
              {icons[item.to]}
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-line pt-3">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
              navigate(LOGIN_PATH, { replace: true });
            }}
            className={`${linkBase} w-full cursor-pointer text-left text-ink-2 hover:bg-bad-bg hover:text-bad`}
          >
            <Icon>
              <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
            </Icon>
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

export default SideNavBar;
