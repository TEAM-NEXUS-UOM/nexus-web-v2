
import { useLocation } from "react-router-dom";
import { useAuth } from "../auth";
import ThemeToggle from "../../theme/ThemeToggle";
import { ROLE_LABELS } from "./roleLabels";
import Avatar from "../avatar/Avatar";
import { rolePhoto } from "../avatar/rolePhotos";
import type { NavItem, PortalConfig, PortalNavItem } from "./types";

function getAllNavItems(nav: PortalNavItem[]): NavItem[] {
  return nav.flatMap((item) =>
    "items" in item ? item.items : [item]
  );
}

function currentItem(nav: NavItem[], pathname: string): NavItem | undefined {
  const exact = nav.find((item) => item.to === pathname);
  if (exact) return exact;

  return nav
    .filter(
      (item) =>
        !item.end && pathname.startsWith(`${item.to}/`)
    )
    .sort((a, b) => b.to.length - a.to.length)[0];
}

function AppHeader({ portal }: { portal: PortalConfig }) {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const name = user?.fullName || "Guest";
  const navItems = getAllNavItems(portal.nav);

  const pageTitle =
    currentItem(navItems, pathname)?.label ?? navItems[0]?.label;

  return (
    <header className="sticky top-0 z-20 hidden items-center justify-between gap-4 border-b border-line bg-canvas/80 px-6 py-3 backdrop-blur-md lg:flex xl:px-8">
      <nav aria-label="Breadcrumb" className="truncate text-sm text-ink-3">
        {portal.name}{" "}
        <span className="mx-1.5 text-line-strong">/</span>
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

        <span className="rounded-full border border-line bg-surface px-4 py-1.5 text-right leading-tight">
          <span className="block text-sm font-semibold text-ink">
            {name}
          </span>
          <span className="block text-xs text-ink-3">
            {user ? ROLE_LABELS[user.role] : ""}
          </span>
        </span>

        <Avatar
          name={name}
          seed={user?.userId}
          photoUrl={rolePhoto(user?.role)}
          size="md"
          className="outline outline-1 outline-line"
        />
      </div>
    </header>
  );
}

export default AppHeader;
