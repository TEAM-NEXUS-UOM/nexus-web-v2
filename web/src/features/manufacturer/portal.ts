
import type { PortalConfig } from "../../shared/components/layout/types";

export const manufacturerPortal: PortalConfig = {
  name: "Manufacturer",
  workspace: {
    title: "Manufacturing",
    subtitle: "Admin workspace",
  },
  usesDefaultPalette: true,
  nav: [
    {
      label: "OVERVIEW",
      items: [
        {
          label: "Overview",
          to: "/manufacturer",
          icon: "overview",
          end: true,
        },
      ],
    },
    {
      label: "INVENTORY",
      items: [
        {
          label: "Manufacturing Stocks",
          to: "/manufacturer/stocks",
          icon: "factory",
        },
      ],
    },
    {
      label: "SAP & ORDERS",
      items: [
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
          label: "Warehouse Handover",
          to: "/manufacturer/warehouse-handover",
          icon: "warehouse",
        },
      ],
    },
    {
      label: "MANAGEMENT",
      items: [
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
      ],
    },
    {
      label: "REPORTS",
      items: [
        {
          label: "Reports & History",
          to: "/manufacturer/reports",
          icon: "chart",
        },
      ],
    },
    {
      label: "CONFIGURATION",
      items: [
        {
          label: "Settings",
          to: "/manufacturer/settings",
          icon: "settings",
        },
      ],
    },
  ],
};
