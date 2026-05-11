/**
 * useBackend.ts — Stub. Backend removed; all data lives in localStorage.
 */
import { useAuthStore } from "../lib/auth-store";

export function useBackend() {
  const tok = useAuthStore((s) => s.token);
  return { actor: null, token: tok, isFetching: false, isConnected: false };
}
