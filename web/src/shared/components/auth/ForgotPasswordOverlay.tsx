
import { useState } from "react";
import {
  forgotPassword,
  verifyPasswordResetOtp,
  resetPassword,
} from "../../services/authApi";
import { ApiError } from "../../services/api";

type Step = "email" | "otp" | "password" | "success";

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

interface ForgotPasswordOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

function ForgotPasswordOverlay({
  isOpen,
  onClose,
}: ForgotPasswordOverlayProps) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();

  const handleClose = () => {
    setError("");
    setMessage("");
    setStep("email");
    setOtp("");
    setResetToken("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    onClose();
  };

  const handleSendOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const response = await forgotPassword({ email: normalizedEmail });
      setMessage(
        response.message ||
        "If the account exists, a reset code has been sent.",
      );
      setStep("otp");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const response = await verifyPasswordResetOtp({
        email: normalizedEmail,
        otp,
      });

      if (!response.resetToken) {
        throw new Error(
          "The server did not return a reset token. Please try again.",
        );
      }

      setResetToken(response.resetToken);
      setMessage(response.message || "OTP verified successfully.");
      setStep("password");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await resetPassword({
        email: normalizedEmail,
        resetToken,
        newPassword,
        confirmPassword,
      });

      setMessage(
        response.message || "Your password has been reset successfully.",
      );
      setStep("success");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`absolute inset-0 z-30 min-h-full overflow-y-auto overflow-x-hidden bg-surface transform-gpu transition-transform duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen
          ? "pointer-events-auto translate-x-0"
          : "pointer-events-none translate-x-[100vw]"
        }`}
    >
      <div className="flex min-h-full w-full items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <button
            type="button"
            onClick={handleClose}
            tabIndex={isOpen ? 0 : -1}
            className="mb-8 flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-ink transition-colors hover:text-brand"
          >
            <span aria-hidden="true">←</span>
            Back to Sign In
          </button>

          {step !== "success" && (
            <>
              <p className="mb-3 text-xs font-bold tracking-[0.18em] text-brand-ink">
                NEXUS ACCOUNT SECURITY
              </p>

              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {step === "email" && "Forgot Password?"}
                {step === "otp" && "Verify Your Email"}
                {step === "password" && "Create New Password"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-ink-2">
                {step === "email" &&
                  "Enter your registered work email address. We will send you a password reset code."}
                {step === "otp" &&
                  `Enter the 6-digit verification code sent to ${normalizedEmail}.`}
                {step === "password" &&
                  "Your email has been verified. Enter your new password below."}
              </p>
            </>
          )}

          {step === "email" && (
            <form onSubmit={handleSendOtp} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-2 block text-sm font-medium text-ink-2"
                >
                  Work Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  placeholder="manager@nexus.lk"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  tabIndex={isOpen ? 0 : -1}
                  className="h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full cursor-pointer rounded-full bg-brand text-base font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Sending..." : "Send Reset Code"}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="forgot-otp"
                  className="mb-2 block text-sm font-medium text-ink-2"
                >
                  6-Digit Verification Code
                </label>
                <input
                  id="forgot-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  required
                  tabIndex={isOpen ? 0 : -1}
                  className="h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-center text-xl font-semibold tracking-[0.5em] text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="h-12 w-full cursor-pointer rounded-full bg-brand text-base font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Verifying..." : "Verify Code"}
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setError("");
                  setMessage("");
                  setStep("email");
                }}
                className="w-full cursor-pointer text-sm font-semibold text-brand-ink hover:underline"
              >
                Change email address
              </button>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleResetPassword} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-2 block text-sm font-medium text-ink-2"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={8}
                  required
                  tabIndex={isOpen ? 0 : -1}
                  className="h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="mb-2 block text-sm font-medium text-ink-2"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={8}
                  required
                  tabIndex={isOpen ? 0 : -1}
                  className="h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-2">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(event) => setShowPassword(event.target.checked)}
                  tabIndex={isOpen ? 0 : -1}
                  className="h-4 w-4 accent-brand"
                />
                Show passwords
              </label>

              <p className="text-xs text-ink-3">
                Password must contain at least 8 characters.
              </p>

              <button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full cursor-pointer rounded-full bg-brand text-base font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          {step === "success" && (
            <div className="mt-8">
              <div className="mb-5 grid h-14 w-14 place-items-center rounded-full bg-brand/10 text-2xl text-brand">
                ✓
              </div>
              <h2 className="font-display text-3xl font-bold text-ink">
                Password Reset Complete
              </h2>
              <p className="mt-3 text-sm leading-6 text-ink-2">
                Your password has been changed successfully. You can now sign
                in using your new password.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-8 h-12 w-full cursor-pointer rounded-full bg-brand text-base font-semibold text-white transition hover:bg-brand-strong"
              >
                Back to Sign In
              </button>
            </div>
          )}

          {message && step !== "success" && (
            <p role="status" className="mt-5 text-sm text-brand-ink">
              {message}
            </p>
          )}

          {error && (
            <p role="alert" className="mt-5 text-sm text-bad">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordOverlay;
