import type { Role } from "../../types/auth.types";

// How each role is named in the header of every portal.
export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super admin",
  MANUFACTURING_ADMIN: "Manufacturer admin",
  WAREHOUSE_ADMIN: "Warehouse admin",
  WAREHOUSE_SUPERVISOR: "Warehouse supervisor",
  AGENCY_MANAGER: "Agency manager",
  AGENT: "Agent",
};
