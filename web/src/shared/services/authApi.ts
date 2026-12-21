import { apiRequest } from "./api";
import type { Role } from "../types/auth.types";
import type { LoginRequest, LoginResponse } from "../../api/types";

// The backend calls the warehouse manager WAREHOUSE_ADMIN.
const BACKEND_TO_WEB_ROLE: Record<string, Role> = {
  SUPER_ADMIN: "SUPER_ADMIN",
  MANUFACTURING_ADMIN: "MANUFACTURING_ADMIN",
  WAREHOUSE_ADMIN: "WAREHOUSE_MANAGER",
  WAREHOUSE_SUPERVISOR: "WAREHOUSE_SUPERVISOR",
  AGENCY_MANAGER: "AGENCY_MANAGER",
};

/** Maps a backend role to a web role. Returns null for roles with no web app (e.g. AGENT). */
export function toWebRole(backendRole: string | undefined): Role | null {
  return backendRole ? (BACKEND_TO_WEB_ROLE[backendRole] ?? null) : null;
}

export async function loginWithBackend(
  credentials: LoginRequest,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}
