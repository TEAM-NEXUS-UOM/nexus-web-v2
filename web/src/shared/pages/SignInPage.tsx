import { Link, Navigate } from "react-router-dom";
import AuthSidePanel from "../components/auth/AuthSidePanel";
import SignInForm from "../components/auth/SignInForm";
import { useAuth, getHomePath } from "../components/auth";
import SiteFooter from "../components/layout/SiteFooter";
import ThemeToggle from "../theme/ThemeToggle";

function SignInPage() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  return (
    <div className="nx-themed flex min-h-dvh w-full flex-col bg-surface font-body text-ink">
      <div className="relative flex w-full flex-col lg:flex-row">
        <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
          <Link
            to="/"
            className="rounded-full border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-subtle"
          >
            ← Home
          </Link>
          <ThemeToggle />
        </div>
        <div className="w-full lg:w-1/2">
          <AuthSidePanel />
        </div>
        <div className="w-full lg:w-1/2">
          <SignInForm />
        </div>
      </div>
      <SiteFooter showCta={false} />
    </div>
  );
}

export default SignInPage;
