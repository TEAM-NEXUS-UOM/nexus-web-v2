import type { PortalConfig } from "../../shared/components/layout/types";

// These pages use the default Tailwind palette; the shell maps it to the theme in dark mode.
export const manufacturerPortal: PortalConfig = {
  name: "Manufacturer",
  workspace: {
    title: "Manufacturing",
    subtitle: "Admin workspace",
  },
  usesDefaultPalette: true,
  nav: [
    {
      label: "Overview",
      to: "/manufacturer",
      icon: "overview",
      end: true,
    },
    {
      label: "Manufacturing Stocks",
      to: "/manufacturer/stocks",
      icon: "factory",
    },
    {
      label: "SAP Requirements",
      to: "/manufacturer/sap-requirements",
      icon: "document",
    },
    {
      label: "Agency Orders",
      to: "/manufacturer/agency-orders",
      icon: "calendar",
    },
    {
      label: "Order Stock Management",
      to: "/manufacturer/order-stock-management",
      icon: "box",
    },
    {
      label: "Send to warehouse",
      to: "/manufacturer/send-to-warehouse",
      icon: "truck",
    },
    {
      label: "Warehouse Handover",
      to: "/manufacturer/warehouse-handover",
      icon: "warehouse",
    },
    {
      label: "Agency Management",
      to: "/manufacturer/agencies",
      icon: "store",
    },
    {
      label: "Employee Management",
      to: "/manufacturer/employees",
      icon: "badge",
    },
    {
      label: "Reports & History",
      to: "/manufacturer/reports",
      icon: "chart",
    },
    {
      label: "Settings",
      to: "/manufacturer/settings",
      icon: "settings",
    },

  ],
};