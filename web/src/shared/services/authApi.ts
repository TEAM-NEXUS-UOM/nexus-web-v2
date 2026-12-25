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

export interface PasswordResetResponse {
  message: string;
  resetToken: string | null;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyPasswordResetOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}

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

export async function forgotPassword(
  request: ForgotPasswordRequest,
): Promise<PasswordResetResponse> {
  return apiRequest<PasswordResetResponse>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function verifyPasswordResetOtp(
  request: VerifyPasswordResetOtpRequest,
): Promise<PasswordResetResponse> {
  return apiRequest<PasswordResetResponse>("/api/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function resetPassword(
  request: ResetPasswordRequest,
): Promise<PasswordResetResponse> {
  return apiRequest<PasswordResetResponse>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(request),
  });
}
