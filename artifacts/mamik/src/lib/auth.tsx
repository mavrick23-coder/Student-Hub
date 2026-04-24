import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { API_BASE } from "@/lib/queryClient";

export type Plan = "free" | "premium";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  plan: Plan;
  usage?: {
    messagesToday: number;
    quizzesToday: number;
    maxMessages: number | null;
    maxQuizzes: number | null;
    maxQuestionsPerQuiz: number | null;
  };
}

interface AuthCtx {
  user: AuthUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  upgrade: () => Promise<void>;
  downgrade: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

async function jsonFetch(path: string, init?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.error || data?.detail || "";
    } catch {
      // ignore
    }
    throw new Error(detail || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await jsonFetch("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const signup = useCallback(
    async (email: string, password: string, name: string) => {
      await jsonFetch("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      });
      await refresh();
    },
    [refresh],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      await jsonFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await refresh();
    },
    [refresh],
  );

  const logout = useCallback(async () => {
    await jsonFetch("/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const upgrade = useCallback(async () => {
    await jsonFetch("/auth/upgrade", { method: "POST" });
    await refresh();
  }, [refresh]);

  const downgrade = useCallback(async () => {
    await jsonFetch("/auth/downgrade", { method: "POST" });
    await refresh();
  }, [refresh]);

  return (
    <Ctx.Provider value={{ user, loading, refresh, signup, login, logout, upgrade, downgrade }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
