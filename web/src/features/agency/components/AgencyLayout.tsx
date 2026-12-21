import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import SideNavBar from "./SideNavBar";

function AgencyLayout() {
  const { pathname } = useLocation();

  return (
    <div className="nx-themed flex min-h-dvh flex-col bg-canvas font-body text-ink antialiased lg:flex-row">
      <SideNavBar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 px-4 py-5 md:px-6 md:py-6 xl:px-8 xl:py-8">
          {/* key re-runs the short entrance when the page changes */}
          <div key={pathname} className="nx-page-in mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AgencyLayout;
