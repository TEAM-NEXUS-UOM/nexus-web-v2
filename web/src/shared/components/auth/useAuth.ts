import { AuthContext } from "./AuthContext";
import { useContext } from "react";

//This hook is used to access the authentication context. It throws an error if used outside of the AuthProvider.

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside the auth provider");
  return ctx;
}
