import type { PortalConfig } from "../../shared/components/layout/types";

export const agencyPortal: PortalConfig = {
  name: "Agency",
  workspace: { title: "Colombo Distribution", subtitle: "Western Province" },
  usesDefaultPalette: false,
  nav: [
    { label: "Overview", to: "/agency/dashboard", icon: "overview" },
    { label: "Dispatches", to: "/agency/dispatches", icon: "box" },
    { label: "Inventory & allocation", to: "/agency/inventory", icon: "list" },
    { label: "Delivery trips", to: "/agency/trips", icon: "truck" },
    { label: "Live monitoring", to: "/agency/monitoring", icon: "map" },
    { label: "Fleet & team", to: "/agency/fleet", icon: "team" },
    { label: "Retail outlets", to: "/agency/outlets", icon: "store" },
    { label: "Order summaries", to: "/agency/orders", icon: "document" },
    { label: "Agency settings", to: "/agency/settings", icon: "settings" },
  ],
};
