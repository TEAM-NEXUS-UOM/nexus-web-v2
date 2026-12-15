import { type AuthUser, type Role } from "../types/auth.types";
import { mockUsers } from "../mock/mockUsers";

const USER_STORAGE_KEY = "nexus.CurrentUser";
const TOKEN_STORAGE_KEY = "nexus.AccessToken";

export function getCurrentUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_STORAGE_KEY);

  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AuthUser;

    if (
      !parsed.userId ||
      !parsed.email ||
      !parsed.role ||
      !(parsed.role in HOME_PATH)
    ) {
      logOut();
      return null;
    }

    return parsed;
  } catch {
    logOut();
    return null;
  }
}

export function setCurrentUser(user: AuthUser): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

export function setAccessToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function logOut(): void {
  localStorage.removeItem(USER_STORAGE_KEY);
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}
// Development-only users for DevRoleSwitcher
export function getMockUsers(): AuthUser[] {
  return mockUsers;
}

export const LOGIN_PATH = "/signin";

const HOME_PATH: Record<Role, string> = {
  SUPER_ADMIN: "/admin",
  MANUFACTURING_ADMIN: "/manufacturer",
  WAREHOUSE_ADMIN: "/warehouse",
  WAREHOUSE_SUPERVISOR: "/warehouse",
  AGENCY_MANAGER: "/agency",
  AGENT: "/agent",
};

export function getHomePath(role: Role): string {
  return HOME_PATH[role];
}
