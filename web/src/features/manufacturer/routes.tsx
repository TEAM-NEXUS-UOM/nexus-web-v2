
import { Route } from "react-router-dom";

import ManufacturerLayout from "./components/layout/ManufacturerLayout";

import Dashboard from "./pages/Dashboard";
import SapRequirements from "./pages/SapRequirements";
import ManufacturingStocks from "./pages/ManufacturingStocks";
import OrderStockManagement from "./pages/OrderStockManagement";
import WarehouseHandover from "./pages/WarehouseHandover";
import SendToWarehouse from "./pages/SendToWarehouse";
import ComingSoon from "./pages/ComingSoon";

import { RoleGuard } from "../../shared/components/auth";
import AgencyOrders from "./pages/AgencyOrders";
import EmployeeManagement from "./pages/EmployeeManagement";
import AgencyManagement from "./pages/AgencyManagement";



export const manufacturerRoutes = (
    <>
        {/* Protected Manufacturer Routes */}
        <Route
            element={
                <RoleGuard allow={["MANUFACTURING_ADMIN"]} />
            }
        >
            <Route
                path="/manufacturer"
                element={<ManufacturerLayout />}
            >
                <Route index element={<Dashboard />} />

                <Route
                    path="dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="sap-requirements"
                    element={<SapRequirements />}
                />

                <Route path="agency-orders" element={<AgencyOrders />} />

                <Route
                    path="stocks"
                    element={<ManufacturingStocks />}
                />

                <Route
                    path="order-stock-management"
                    element={<OrderStockManagement />}
                />

                <Route
                    path="send-to-warehouse"
                    element={<SendToWarehouse />}
                />

                <Route
                    path="warehouse-handover"
                    element={<WarehouseHandover />}
                />
                <Route
                    path="employees"
                    element={<EmployeeManagement />}
                />

                <Route path="agencies" element={<AgencyManagement />} />

                <Route path="*" element={<ComingSoon />} />
            </Route>
        </Route>
    </>
);
