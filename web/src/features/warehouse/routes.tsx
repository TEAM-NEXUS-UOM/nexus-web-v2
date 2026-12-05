import { Navigate, Route } from "react-router-dom";
import RoleGuard from "../../shared/components/auth/RoleGuard";
import { useAuth } from "../../shared/components/auth/useAuth";
import AdminDashboard from "./Admin/pages/AdminDashboard";
import IncomingReceive from "./Admin/pages/IncomingReceive";
import Inventory from "./Admin/pages/Inventory";
import DispatchToAgency from "./Admin/pages/DispatchToAgency";
import AgencyOrders from "./Admin/pages/AgencyOrders";
import PickupScheduling from "./Admin/pages/PickupScheduling";
import SupervisorDashboard from "./Supervisor/Pages/SupervisorDashboard";
import StockPicking from "./Supervisor/Pages/StockPicking";
import PackingLoading from "./Supervisor/Pages/PackingLoading";
import VehicleArrivalPickup from "./Supervisor/Pages/VehicleArrivalPickup";
import DispatchReview from "./Supervisor/Pages/DispatchReview";

function WarehouseLanding() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role === "WAREHOUSE_MANAGER") return <Navigate to="/warehouse/admin/dashboard" replace />;
  if (user.role === "WAREHOUSE_SUPERVISOR") return <Navigate to="/warehouse/supervisor/dashboard" replace />;
  return <Navigate to="/unauthorized" replace />;
}

// Warehouse-owned routes only. Shared authentication and mock-user data are unchanged.
export const warehouseRoutes = (
  <>
    <Route path="/warehouse" element={<WarehouseLanding />} />
    <Route path="/warehouse/admin" element={<RoleGuard allow={["WAREHOUSE_MANAGER"]} />}>
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="incoming" element={<IncomingReceive />} />
      <Route path="inventory" element={<Inventory />} />
      <Route path="dispatch" element={<DispatchToAgency />} />
      <Route path="orders" element={<AgencyOrders />} />
      <Route path="pickups" element={<PickupScheduling />} />
    </Route>
    <Route path="/warehouse/supervisor" element={<RoleGuard allow={["WAREHOUSE_SUPERVISOR"]} />}>
      <Route path="dashboard" element={<SupervisorDashboard />} />
      <Route path="picking" element={<StockPicking />} />
      <Route path="loading" element={<PackingLoading />} />
      <Route path="vehicle" element={<VehicleArrivalPickup />} />
      <Route path="review" element={<DispatchReview />} />
    </Route>
  </>
);
