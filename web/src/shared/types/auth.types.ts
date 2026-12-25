import type { ManufacturerAdminRole } from "./manufacturerAdmin.types";
import type { Id } from "./common";
import type { AgencyAdminRole } from "./AgencyAdmin.types";
import type { AgentRole } from "./agent.types";

export type Role =
  | "SUPER_ADMIN"
  | ManufacturerAdminRole
  | AgencyAdminRole
  | "WAREHOUSE_ADMIN"
  | "WAREHOUSE_SUPERVISOR"
  | AgentRole;

export interface AuthUser {
  userId: Id;
  fullName: string;
  email: string;
  role: Role;
  warehouseId: Id | null;
  agencyId: Id | null;
  mustChangePassword?: boolean;
}
