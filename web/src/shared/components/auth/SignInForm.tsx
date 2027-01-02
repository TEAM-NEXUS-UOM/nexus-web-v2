
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import {
  getHomePath,
  logOut,
  setAccessToken,
} from "../../services/authService";
import { loginWithBackend, toWebRole } from "../../services/authApi";
import { ApiError } from "../../services/api";
import ForgotPasswordOverlay from "./ForgotPasswordOverlay";
import type { AuthUser } from "../../types/auth.types";

const NO_CONNECTION = 0;

// Messages for failed sign-ins, by HTTP status.
const LOGIN_ERRORS: Record<number, string> = {
  [NO_CONNECTION]: "Unable to connect to the server. Check your connection.",
  400: "Please check the information you entered.",
  401: "Invalid email or password.",
  403: "Your account does not have permission to access this system.",
  404: "The requested resource could not be found.",
  500: "Server error. Please try again later.",
  502: "Server error. Please try again later.",
  503: "Server error. Please try again later.",
};

function loginErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return (
      LOGIN_ERRORS[err.status] ?? "Something went wrong. Please try again."
    );
  }

  if (err instanceof Error) return err.message;

  return "Login failed. Please try again.";
}

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [isPasswordError, setIsPasswordError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const [emailError, setEmailError] = useState(false);
  const [isPasswordError, setIsPasswordError] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  return (
    <div className="relative min-h-[620px] w-full lg:min-h-dvh">
      <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-6 py-10 sm:px-8 lg:h-dvh lg:py-0 xl:max-w-lg">
        <h2 className="font-display text-4xl font-bold tracking-tight text-ink">
          Welcome Back
        </h2>

        <p className="text-ink-2">Sign in to your workspace</p>

        <form
          noValidate
          className="flex flex-col space-y-4 py-2"
          onSubmit={async (event) => {
            event.preventDefault();

            const isEmailWrong = !/^\S+@\S+\.\S+$/.test(email.trim());
            const isPasswordWrong = password.trim() === "";

            const isEmailWrong = !/^\S+@\S+\.\S+$/.test(email.trim());
            const isPasswordWrong = password.trim() === "";

            setEmailError(isEmailWrong);
            setIsPasswordError(isPasswordWrong);
            setError("");

            if (isEmailWrong || isPasswordWrong) {
              setError("Please enter a valid email and a password.");
              return;
            }

            setIsLoading(true);

            try {
              const normalizedEmail = email.trim().toLowerCase();

              // Clear any previous session before signing in.
              logOut();

              const response = await loginWithBackend({
                email: normalizedEmail,
                password,
              });

              //here an agent gives null
              const role = toWebRole(response.role);

              if (!role || !response.accessToken || !response.userId) {
                throw new Error(
                  "This account can't use the web app. Please use the mobile app.",
                );
              }

              // The OpenAPI schema will include this after backend type generation.
              const mustChangePassword =
                (response as typeof response & {
                  mustChangePassword?: boolean;
                }).mustChangePassword ?? false;

              setAccessToken(response.accessToken);

              const authenticatedUser: AuthUser = {
                userId: response.userId,
                fullName: response.fullName ?? "",
                email: response.email ?? normalizedEmail,
                role,
                agencyId: response.agencyId ?? null,
                warehouseId: response.warehouseId ?? null,
                mustChangePassword,
              };

              login(authenticatedUser);

              // First-login users must change their initial password first.
              if (mustChangePassword) {
                navigate("/change-password", { replace: true });
                return;
              }

              const home = getHomePath(authenticatedUser.role);
              const canReturn =
                !!from && (from === home || from.startsWith(home + "/"));

              navigate(canReturn ? from : home, { replace: true });
            } catch (err) {
              setError(loginErrorMessage(err));

              if (err instanceof ApiError && err.status === 401) {
                setEmailError(true);
                setIsPasswordError(true);
              }
            } finally {
              setIsLoading(false);
            }
          }}
        >
          <label htmlFor="workEmail" className="text-sm font-medium text-ink-2">
            Work Email
          </label>

          <input
            id="workEmail"
            type="email"
            autoComplete="email"
            placeholder="manager@nexus.lk"
            className={`h-12 w-full rounded-xl border bg-surface px-3.5 text-base text-ink placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4 ${
              emailError
                ? "border-bad focus:border-bad focus:ring-bad/15"
                : "border-line-strong focus:border-brand focus:ring-brand/15"
            }`}
            aria-invalid={emailError}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError(false);
            }}
            required
          />

          <label htmlFor="password" className="text-sm font-medium text-ink-2">
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password here"
              className={`h-12 w-full rounded-xl border bg-surface px-3.5 pr-12 text-base text-ink placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-4 ${
                isPasswordError
                  ? "border-bad focus:border-bad focus:ring-bad/15"
                  : "border-line-strong focus:border-brand focus:ring-brand/15"
              }`}
              aria-invalid={isPasswordError}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setIsPasswordError(false);
              }}
              required
            />

            <button
              type="button"
              aria-label={
                isPasswordVisible
                  ? "Release to hide password"
                  : "Hold to show password"
              }
              title="Hold to show password"
              className="absolute inset-y-0 right-0 flex cursor-pointer items-center justify-center px-3 text-ink-3 hover:text-brand-ink focus:outline-none"
              onPointerDown={() => setIsPasswordVisible(true)}
              onPointerUp={() => setIsPasswordVisible(false)}
              onPointerLeave={() => setIsPasswordVisible(false)}
              onPointerCancel={() => setIsPasswordVisible(false)}
              onBlur={() => setIsPasswordVisible(false)}
              onContextMenu={(event) => event.preventDefault()}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  setIsPasswordVisible(true);
                }
              }}
              onKeyUp={() => setIsPasswordVisible(false)}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {isPasswordVisible ? (
                  <>
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </>
                ) : (
                  <>
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8" />
                    <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7c1 0 2-.2 2.9-.5" />
                  </>
                )}
              </svg>
            </button>
          </div>

          <section className="flex flex-wrap items-center justify-between gap-2 px-1 py-2">
            <label
              htmlFor="remember"
              className="flex cursor-pointer items-center gap-2"
            >
              <input
                id="remember"
                type="checkbox"
                className="h-4 w-4 accent-brand"
              />
              <span className="text-sm text-ink-2">Remember Me</span>
            </label>

            <button
              type="button"
              onClick={() => setIsForgotPasswordOpen(true)}
              className="cursor-pointer text-xs font-bold text-brand-ink transition-colors hover:text-brand hover:underline"
            >
              Forgot password?
            </button>
          </section>

          {error && (
            <p role="alert" aria-live="polite" className="text-sm text-bad">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="h-12 w-full cursor-pointer rounded-full bg-brand text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-brand-strong active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="flex flex-col items-center justify-center gap-2">
          <p className="text-center text-xs font-light text-ink-2">
            Protected access for authorized staff
          </p>

          <section className="flex gap-2">
            <p className="text-xs font-light text-ink">
              Don't have an account?
            </p>

            <Link
              to="/agency/signup"
              className="cursor-pointer text-xs font-semibold text-brand-ink"
            >
              Sign Up
            </Link>
          </section>
        </div>
      </div>

      <ForgotPasswordOverlay
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
      />
    </div>
  );
}

export default SignInForm;
