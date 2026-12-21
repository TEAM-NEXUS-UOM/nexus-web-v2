import { useLocation } from "react-router-dom";
import { useAuth } from "../../../shared/components/auth";
import ThemeToggle from "../../../shared/theme/ThemeToggle";

const titles: Record<string, string> = {
  dashboard: "Overview",
  dispatches: "Dispatches",
  inventory: "Inventory & allocation",
  trips: "Delivery trips",
  monitoring: "Live monitoring",
  fleet: "Fleet & team",
  outlets: "Retail outlets",
  orders: "Order summaries",
  settings: "Agency settings",
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

function Header() {
  const { pathname } = useLocation();
  const segment = pathname.split("/")[2] ?? "dashboard";
  const pageTitle = titles[segment] ?? "Overview";
  const { user } = useAuth();
  const name = user?.fullName ?? "Guest";

  return (
    <header className="sticky top-0 z-20 hidden items-center justify-between gap-4 border-b border-line bg-canvas/80 px-6 py-3 backdrop-blur-md lg:flex xl:px-8">
      <nav aria-label="Breadcrumb" className="truncate text-sm text-ink-3">
        Agency <span className="mx-1.5 text-line-strong">/</span>
        <span className="font-semibold text-ink">{pageTitle}</span>
      </nav>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden items-center gap-2 rounded-full bg-ok-bg px-3 py-1.5 text-xs font-semibold text-ok xl:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok-solid opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ok-solid" />
          </span>
          All systems online
        </span>
        <ThemeToggle />
        <span className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-xs font-bold text-white">
            {initials(name)}
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-ink">{name}</span>
            <span className="block text-xs text-ink-3">Manager</span>
          </span>
        </span>
      </div>
    </header>
  );
}

export default Header;
