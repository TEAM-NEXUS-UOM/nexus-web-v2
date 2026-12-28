import type { ReactNode } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppHeader from "./AppHeader";
import type { PortalConfig } from "./types";

interface Props {
  portal: PortalConfig;
  /** Page content. Leave out when the shell is a route layout; the matched route renders instead. */
  children?: ReactNode;
}

/**
 * The frame every portal shares: sidebar, header and the page area.
 * Every portal supports dark mode; portals on the default palette get .nx-compat.
 */
function AppShell({ portal, children }: Props) {
  const { pathname } = useLocation();

  return (
    <div
      className={`nx-themed flex min-h-dvh flex-col bg-canvas font-body text-ink antialiased lg:flex-row ${
        portal.usesDefaultPalette ? "nx-compat" : ""
      }`}
    >
      <AppSidebar portal={portal} />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader portal={portal} />
        <main className="flex-1 px-4 py-5 md:px-6 md:py-6 xl:px-8 xl:py-8">
          {/* key re-runs the short entrance animation when the page changes */}
          <div key={pathname} className="nx-page-in mx-auto w-full max-w-7xl">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AppShell;
