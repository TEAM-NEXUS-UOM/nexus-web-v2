
import { getAccessToken, logOut, LOGIN_PATH } from "./authService";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const LOGIN_ENDPOINT = "/api/auth/login";

/** Error thrown for any failed API call. `status` is 0 when the server can't be reached. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;

    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

/** Sends a request to the backend with the stored JWT and returns the JSON body. */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  let response: Response;

  try {
    const isFormData = options.body instanceof FormData;

    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...(!isFormData ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      0,
      "Cannot reach the server. Please try again later.",
    );
  }

  // Expired or missing token: end the session.
  // A failed login keeps its own backend error message.
  if (response.status === 401 && endpoint !== LOGIN_ENDPOINT) {
    logOut();
    window.location.assign(LOGIN_PATH);

    throw new ApiError(
      401,
      "Your session has ended. Please sign in again.",
    );
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    // Support both Spring error response formats.
    const errorMessage =
      errorData?.error ||
      errorData?.message ||
      `Request failed: ${response.status}`;

    throw new ApiError(response.status, errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
