import { Route, Navigate } from "react-router-dom";

import AgencyLayout from "./components/AgencyLayout";
import Dashboard from "./pages/Dashboard";
import Dispatches from "./pages/Dispatches";
import ComingSoon from "./pages/ComingSoon";
import Inventory from "./pages/Inventory";
import CreateTrip from "./pages/CreateTrip";
import Trips from "./pages/Trips";
import LiveMonitoring from "./pages/LiveMonitoring";
import RetailOutlets from "./pages/RetailOutlets";
import FleetTeam from "./pages/FleetTeam";

import SignUpPage from "./pages/SignUpPage";
import { RoleGuard, LOGIN_PATH } from "../../shared/components/auth";

export const agencyRoutes = (
  <>
    <Route
      path="/agency/signin"
      element={<Navigate to={LOGIN_PATH} replace />}
    />
    <Route path="/agency/signup" element={<SignUpPage />} />

    <Route path="/agency" element={<RoleGuard allow={["AGENCY_MANAGER"]} />}>
      <Route element={<AgencyLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="dispatches" element={<Dispatches />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="trips" element={<Trips />} />
        <Route path="trips/new" element={<CreateTrip />} />
        <Route path="monitoring" element={<LiveMonitoring />} />
        <Route path="outlets" element={<RetailOutlets />} />
        <Route path="fleet" element={<FleetTeam />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Route>
  </>
);
