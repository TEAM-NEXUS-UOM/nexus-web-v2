import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../components/auth/useAuth";
import { apiRequest, ApiError } from "../services/api";
import { LOGIN_PATH } from "../services/authService";

type ChangePasswordResponse = {
  message: string;
};

function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!user) {
    return <Navigate to={LOGIN_PATH} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiRequest<ChangePasswordResponse>(
        "/api/auth/change-password",
        {
          method: "PATCH",
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword,
          }),
        }
      );

      // The backend increments tokenVersion, so the current token is invalid.
      logout();

      navigate(LOGIN_PATH, {
        replace: true,
        state: {
          message: response?.message ?? "Password changed. Please sign in again.",
        },
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to change password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#edf3fc] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <p className="text-sm font-semibold text-[#2858a8]">
          NEXUS / ACCOUNT SECURITY
        </p>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Change your password
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          This is your first sign-in. Change the initial password before
          accessing the Manufacturer Admin workspace.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              Initial password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#2858a8] focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              New password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={8}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#2858a8] focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">
              Confirm new password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={8}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#2858a8] focus:ring-2 focus:ring-blue-100"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#2858a8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#204987] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating password..." : "Change password"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          You will need to sign in again after changing your password.
        </p>
      </section>
    </main>
  );
}

export default ChangePasswordPage;
