import { Routes, Route } from "react-router-dom";
import { adminRoutes } from "../features/admin/routes";
import { manufacturerRoutes } from "../features/manufacturer/routes";
import { warehouseRoutes } from "../features/warehouse/routes";
import { agencyRoutes } from "../features/agency/routes";
import LandingPage from "../shared/pages/LandingPage";
import SignInPage from "../shared/pages/SignInPage";
import ChangePasswordPage from "../shared/pages/ChangePasswordPage";
import NotFound from "../shared/pages/NotFound";
import { LOGIN_PATH } from "../shared/components/auth";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path={LOGIN_PATH} element={<SignInPage />} />
      <Route path="/change-password" element={<ChangePasswordPage />} />

      {adminRoutes}
      {manufacturerRoutes}
      {warehouseRoutes}
      {agencyRoutes}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
