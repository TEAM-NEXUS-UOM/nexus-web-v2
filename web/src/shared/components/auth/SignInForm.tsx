
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import {
  getHomePath,
  setAccessToken,
  logOut,
} from "../../services/authService";
import { loginWithBackend } from "../../services/authApi";
import { ApiError } from "../../services/api";

function SignInForm() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  return (
    <div className="w-full">
      <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-6 py-10 sm:px-8 lg:h-dvh lg:py-0 xl:max-w-lg">
        <h2 className="text-3xl font-bold text-slate-900">
          Welcome Back
        </h2>

        <p className="text-slate-700">
          Sign in to your workspace
        </p>

        <form
          className="flex flex-col space-y-4 py-2"
          onSubmit={async (e) => {
            e.preventDefault();

            setError("");
            setIsLoading(true);

            logOut();

            try {
              const normalizedEmail = email.trim().toLowerCase();

              const response = await loginWithBackend({
                email: normalizedEmail,
                password,
              });

              if (response.role === "AGENT") {
                setError(
                  "Agent accounts can only access Nexus through the mobile application.",
                );
                return;
              }

              setAccessToken(response.accessToken);

              const authenticatedUser = {
                userId: response.userId,
                fullName: response.fullName,
                email: response.email,
                role: response.role,
                agencyId: null,
                warehouseId: null,
              };

              login(authenticatedUser);

              const home = getHomePath(authenticatedUser.role);

              const canReturn =
                !!from &&
                (from === home || from.startsWith(home + "/"));

              navigate(canReturn ? from : home, {
                replace: true,
              });
            } catch (err) {
              if (err instanceof ApiError) {
                switch (err.status) {
                  case 400:
                    setError("Please check the information you entered.");
                    break;

                  case 401:
                    setError("Invalid email or password.");
                    break;

                  case 403:
                    setError("Your account does not have permission to access this system.");
                    break;

                  case 404:
                    setError("The requested resource could not be found.");
                    break;

                  case 500:
                  case 502:
                  case 503:
                    setError("Server error. Please try again later.");
                    break;

                  default:
                    setError("Something went wrong. Please try again.");
                }
              } else if (err instanceof TypeError) {
                setError("Unable to connect to the server. Check your connection.");
              } else {
                setError("Login failed. Please try again.");
              }
            } finally {
              setIsLoading(false);
            }
          }}
        >
          <label
            htmlFor="workEmail"
            className="text-sm text-slate-700"
          >
            Work Email
          </label>

          <input
            id="workEmail"
            type="email"
            autoComplete="email"
            placeholder="manager@nexus.lk"
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label
            htmlFor="password"
            className="text-sm text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password here"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-12 text-base"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-slate-500 hover:text-primary focus:outline-none"
              onPointerDown={() => setIsPasswordVisible(true)}
              onPointerUp={() => setIsPasswordVisible(false)}
              onPointerLeave={() => setIsPasswordVisible(false)}
              onPointerCancel={() => setIsPasswordVisible(false)}
              onBlur={() => setIsPasswordVisible(false)}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  setIsPasswordVisible(true);
                }
              }}
              onKeyUp={() => setIsPasswordVisible(false)}
            >
              {isPasswordVisible ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3.1 3.8" />
                  <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7c1 0 2-.2 2.9-.5" />
                </svg>
              )}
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
                className="h-4 w-4"
              />

              <span className="text-sm text-slate-700">
                Remember Me
              </span>
            </label>

            <p className="cursor-pointer text-xs font-bold text-primary">
              Forgot password?
            </p>
          </section>

          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer rounded-full bg-primary py-2.5 text-lg font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="flex flex-col items-center justify-center gap-2">
          <p className="text-center text-xs font-light text-slate-700">
            Protected access for authorized staff
          </p>

          <section className="flex gap-2">
            <p className="text-xs font-light text-slate-800">
              Don't have an account?
            </p>

            <Link
              to="/agency/signup"
              className="cursor-pointer text-xs font-semibold text-primary"
            >
              Sign Up
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

export default SignInForm;
