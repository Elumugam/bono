import { create } from "zustand";
import type { UserRole } from "../types";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  createdAt: number;
  isFirstLogin?: boolean;
  lawyerStatus?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  isHydrated: boolean;
  setUser: (user: User, token: string) => void;
  updateUser: (partial: Partial<User>) => void;
  logout: () => Promise<void>;
  setLoading: (loading: boolean) => void;
  setHydrated: () => void;
  setBackend: (backend: unknown) => void;
  initialize: () => Promise<void>;
}

const TOKEN_KEY = "bono_auth_token";
const SESSION_KEY = "bono_auth_session";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  role: null,
  isLoading: false,
  isHydrated: false,

  setUser: (user, token) => {
    localStorage.setItem(TOKEN_KEY, token);
    set({ user, token, role: user.role as UserRole, isLoading: false });
  },

  updateUser: (partial) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...partial } : null,
    })),

  logout: async () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
    set({ user: null, token: null, role: null });
  },

  setLoading: (loading) => set({ isLoading: loading }),

  setHydrated: () => set({ isHydrated: true }),

  setBackend: () => {
    /* no-op */
  },

  initialize: async () => {
    if (get().isHydrated) return;
    try {
      const { initializeSeedData } = await import("./storage");
      initializeSeedData();

      const rawSession = localStorage.getItem(SESSION_KEY);
      if (rawSession) {
        const session = JSON.parse(rawSession) as {
          userId: string;
          token: string;
          expiresAt: number;
          role: string;
        };
        if (session.expiresAt > Date.now()) {
          const { apiGetMe } = await import("./api");
          const user = await apiGetMe();
          if (user) {
            set({ user, token: session.token, role: user.role as UserRole });
          } else {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(SESSION_KEY);
          }
        } else {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(SESSION_KEY);
    }
    set({ isHydrated: true });
  },
}));
