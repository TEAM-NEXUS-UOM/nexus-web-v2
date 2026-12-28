import { apiRequest } from "./api";
import type { Role } from "../types/auth.types";
import type { LoginRequest, LoginResponse } from "../../api/types";

// Roles that can use the web app. Names match the backend's Role enum.
// AGENT is left out: agents use the mobile app.
const WEB_ROLES: Role[] = [
  "SUPER_ADMIN",
  "MANUFACTURING_ADMIN",
  "WAREHOUSE_ADMIN",
  "WAREHOUSE_SUPERVISOR",
  "AGENCY_MANAGER",
];

/** The role if it can use the web app, otherwise null (e.g. AGENT). */
export function toWebRole(backendRole: string | undefined): Role | null {
  return WEB_ROLES.find((r) => r === backendRole) ?? null;
}

export async function loginWithBackend(
  credentials: LoginRequest,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}
