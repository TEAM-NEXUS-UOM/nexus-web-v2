import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import {
  getHomePath,
  getMockUsers,
  logOut,
  setAccessToken,
} from "../../services/authService";
import { loginWithBackend } from "../../services/authApi";

function SignInForm() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  return (
    <div className="w-full">
      <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-4 px-6 py-10 sm:px-8 lg:h-dvh lg:py-0 xl:max-w-lg">
        <h2 className="font-display text-4xl font-bold tracking-tight text-ink">
          Welcome Back
        </h2>
        <p className="text-ink-2">Sign in to your workspace</p>

        <form
          className="flex flex-col space-y-4 py-2"
          onSubmit={async (e) => {
            e.preventDefault();

            setError("");
            setIsLoading(true);

            try {
              const normalizedEmail = email.trim().toLowerCase();

              // Find user from frontend mock data
              const mockUser = getMockUsers().find(
                (user) => user.email.toLowerCase() === normalizedEmail,
              );

              if (!mockUser) {
                throw new Error("Invalid email address.");
              }

              let authenticatedUser = mockUser;

              // Only Super Admin and Manufacturing Admin use backend login
              if (
                mockUser.role === "SUPER_ADMIN" ||
                mockUser.role === "MANUFACTURING_ADMIN"
              ) {
                const response = await loginWithBackend({
                  email: normalizedEmail,
                  password,
                });

                setAccessToken(response.accessToken);

                authenticatedUser = {
                  userId: response.userId,
                  fullName: response.fullName,
                  email: response.email,
                  role: response.role,
                  agencyId: null,
                  warehouseId: null,
                };
              } else {
                // Mock users do not need backend authentication
                // Remove any previously stored backend token
                logOut();
              }

              login(authenticatedUser);

              const home = getHomePath(authenticatedUser.role);

              const canReturn =
                !!from && (from === home || from.startsWith(home + "/"));

              navigate(canReturn ? from : home, { replace: true });
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Login failed. Please try again.",
              );
            } finally {
              setIsLoading(false);
            }
          }}
        >
          <label
            htmlFor="workEmail"
            className="text-sm font-medium text-ink-2"
          >
            Work Email
          </label>

          <input
            id="workEmail"
            type="email"
            autoComplete="email"
            placeholder="manager@nexus.lk"
            className="h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base text-ink placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label
            htmlFor="password"
            className="text-sm font-medium text-ink-2"
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password here"
            className="h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base text-ink placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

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

            <p className="cursor-pointer text-xs font-bold text-brand-ink">
              Forgot password?
            </p>
          </section>

          {error && <p className="text-sm text-bad">{error}</p>}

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
    </div>
  );
}

export default SignInForm;
