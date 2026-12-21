import { Navigate, Route } from "react-router-dom";
import RoleGuard from "../../shared/components/auth/RoleGuard";
import { useAuth } from "../../shared/components/auth/useAuth";
import { AdminDashboard } from "./Admin/pages/AdminDashboard";
import { IncomingShipmentsPage } from "./Admin/pages/IncomingShipmentsPage";
import { OrderRequestsPage } from "./Admin/pages/OrderRequestsPage";
import { PickupSchedulePage } from "./Admin/pages/PickupSchedulePage";
import { VehicleVerificationPage } from "./Admin/pages/VehicleVerificationPage";
import { VehiclePassesPage } from "./Admin/pages/VehiclePassesPage";
import { CorrectionQueuePage } from "./Admin/pages/CorrectionQueuePage";
import { WarehousePreparationPage } from "./Admin/pages/WarehousePreparationPage";
import { LoadingQuantityPage } from "./Admin/pages/LoadingQuantityPage";
import { DispatchApprovalPage } from "./Admin/pages/DispatchApprovalPage";
import { DispatchRecordsPage } from "./Admin/pages/DispatchRecordsPage";
import { ReportsPage } from "./Admin/pages/ReportsPage";
import { SettingsPage } from "./Admin/pages/SettingsPage";
import SupervisorDashboard from "./Supervisor/Pages/SupervisorDashboard";
import StockPicking from "./Supervisor/Pages/StockPicking";
import PackingLoading from "./Supervisor/Pages/PackingLoading";
import VehicleArrivalPickup from "./Supervisor/Pages/VehicleArrivalPickup";
import DispatchReview from "./Supervisor/Pages/DispatchReview";
import LorryPickups from "./Supervisor/Pages/LorryPickups";

function WarehouseLanding() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/signin" replace />;
  if (user.role === "WAREHOUSE_ADMIN") return <Navigate to="/warehouse/admin/dashboard" replace />;
  if (user.role === "WAREHOUSE_SUPERVISOR") return <Navigate to="/warehouse/supervisor/dashboard" replace />;
  return <Navigate to="/unauthorized" replace />;
}

// Warehouse-owned routes only. Shared authentication and other teams' routes are untouched.
export const warehouseRoutes = (
  <>
    <Route path="/warehouse" element={<WarehouseLanding />} />
    <Route path="/warehouse/admin" element={<RoleGuard allow={["WAREHOUSE_ADMIN"]} />}>
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="incoming" element={<IncomingShipmentsPage />} />
      <Route path="orders" element={<OrderRequestsPage />} />
      <Route path="pickups" element={<PickupSchedulePage />} />
      <Route path="verification" element={<VehicleVerificationPage />} />
      <Route path="passes" element={<VehiclePassesPage />} />
      <Route path="corrections" element={<CorrectionQueuePage />} />
      <Route path="preparation" element={<WarehousePreparationPage />} />
      <Route path="loading" element={<LoadingQuantityPage />} />
      <Route path="review" element={<DispatchApprovalPage />} />
      <Route path="records" element={<DispatchRecordsPage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="/warehouse/supervisor" element={<RoleGuard allow={["WAREHOUSE_SUPERVISOR"]} />}>
      <Route path="dashboard" element={<SupervisorDashboard />} />
      <Route path="lorries" element={<LorryPickups />} />
      <Route path="picking" element={<StockPicking />} />
      <Route path="loading" element={<PackingLoading />} />
      <Route path="vehicle" element={<VehicleArrivalPickup />} />
      <Route path="review" element={<DispatchReview />} />
    </Route>
  </>
);
