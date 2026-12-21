import type { PortalConfig } from "../../shared/components/layout/types";

// Light only until the manufacturer pages use the theme colours (bg-surface, text-ink, …).
export const manufacturerPortal: PortalConfig = {
  name: "Manufacturer",
  workspace: { title: "Manufacturing", subtitle: "Admin workspace" },
  themeable: false,
  nav: [
    { label: "Overview", to: "/manufacturer", icon: "overview", end: true },
    { label: "SAP Requirements", to: "/manufacturer/sap-requirements", icon: "document" },
    { label: "Upcoming Orders", to: "/manufacturer/upcoming-orders", icon: "calendar" },
    { label: "Manufacturing Stocks", to: "/manufacturer/stocks", icon: "factory" },
    { label: "Order Stock Management", to: "/manufacturer/order-stock-management", icon: "list" },
    { label: "Warehouse Handover", to: "/manufacturer/warehouse-handover", icon: "warehouse" },
    { label: "Agency Management", to: "/manufacturer/agencies", icon: "team" },
    { label: "Reports & History", to: "/manufacturer/reports", icon: "chart" },
    { label: "Settings", to: "/manufacturer/settings", icon: "settings" },
  ],
};
