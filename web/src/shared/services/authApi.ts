import { apiRequest } from "./api";
import type { Role } from "../types/auth.types";

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    message: string;
    accessToken: string;
    tokenType: string;
    userId: string;
    fullName: string;
    email: string;
    role: Role;
}

export async function loginWithBackend(
    credentials: LoginRequest,
): Promise<LoginResponse> {
    return apiRequest<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
    });
}