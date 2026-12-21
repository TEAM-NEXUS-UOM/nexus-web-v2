import type { PortalConfig } from "../../shared/components/layout/types";

// Light only until the warehouse pages use the theme colours (bg-surface, text-ink, …).
export const warehouseAdminPortal: PortalConfig = {
  name: "Warehouse",
  workspace: { title: "Warehouse", subtitle: "Admin workspace" },
  themeable: false,
  nav: [
    { label: "Overview", to: "/warehouse/admin/dashboard", icon: "overview" },
    { label: "Order requests", to: "/warehouse/admin/orders", icon: "document" },
    { label: "Correction queue", to: "/warehouse/admin/corrections", icon: "edit" },
    { label: "Pickup schedule", to: "/warehouse/admin/pickups", icon: "calendar" },
    { label: "Vehicle verification", to: "/warehouse/admin/verification", icon: "check" },
    { label: "Vehicle passes", to: "/warehouse/admin/passes", icon: "badge" },
    { label: "Warehouse preparation", to: "/warehouse/admin/preparation", icon: "warehouse" },
    { label: "Loading & quantity check", to: "/warehouse/admin/loading", icon: "box" },
    { label: "Dispatch review", to: "/warehouse/admin/review", icon: "list" },
    { label: "Dispatch records", to: "/warehouse/admin/records", icon: "truck" },
    { label: "Reports", to: "/warehouse/admin/reports", icon: "chart" },
    { label: "Settings", to: "/warehouse/admin/settings", icon: "settings" },
  ],
};

export const warehouseSupervisorPortal: PortalConfig = {
  name: "Warehouse",
  workspace: { title: "Warehouse", subtitle: "Supervisor workspace" },
  themeable: false,
  nav: [
    { label: "Overview", to: "/warehouse/supervisor/dashboard", icon: "overview" },
    { label: "Assigned Dispatches", to: "/warehouse/supervisor/picking", icon: "list" },
    { label: "Dispatch Details", to: "/warehouse/supervisor/loading", icon: "box" },
    { label: "Pickup Monitoring", to: "/warehouse/supervisor/vehicle", icon: "truck" },
    { label: "Completion & Issues", to: "/warehouse/supervisor/review", icon: "alert" },
  ],
};
