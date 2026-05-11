import { useEffect } from "react";
import { useAuthStore } from "../lib/auth-store";

export function useAuth() {
  const {
    user,
    token,
    role,
    isLoading,
    isHydrated,
    setUser,
    updateUser,
    logout,
    setLoading,
  } = useAuthStore();
  return {
    user,
    token,
    role,
    isLoading,
    isHydrated,
    isAuthenticated: !!user,
    isAdmin: role === "Admin",
    isUser: role === "User",
    isLawyer: role === "Lawyer",
    login: setUser,
    updateUser,
    logout,
    setLoading,
  };
}

/**
 * Triggers canister session initialization on mount.
 * Called once at the App root level.
 */
export function useSyncBackend() {
  const initialize = useAuthStore((s) => s.initialize);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  useEffect(() => {
    if (!isHydrated) void initialize();
  }, [initialize, isHydrated]);
}
