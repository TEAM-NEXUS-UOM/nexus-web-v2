
import { getAccessToken } from "./authService";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Custom error that preserves the HTTP status code
export class ApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getAccessToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (response.status === 204) {
        return undefined as T;
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        const message =
            typeof errorData?.message === "string"
                ? errorData.message
                : `Request failed with status ${response.status}`;

        throw new ApiError(response.status, message);
    }

    return response.json() as Promise<T>;
}
