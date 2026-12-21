import { Navigate } from "react-router-dom";
import AuthSidePanel from "../components/auth/AuthSidePanel";
import SignInForm from "../components/auth/SignInForm";
import { useAuth, getHomePath } from "../components/auth";
import ThemeToggle from "../theme/ThemeToggle";

function SignInPage() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }

  return (
    <div className="nx-themed relative flex min-h-dvh w-full flex-col bg-surface font-body text-ink lg:flex-row">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="w-full lg:w-1/2">
        <AuthSidePanel />
      </div>
      <div className="w-full lg:w-1/2">
        <SignInForm />
      </div>
    </div>
  );
}

export default SignInPage;
