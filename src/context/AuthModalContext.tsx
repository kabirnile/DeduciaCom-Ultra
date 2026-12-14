"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const PROMPT_STORAGE_KEY = "deducia_pending_prompt";
const CHECKOUT_STORAGE_KEY = "deducia_pending_checkout";

export interface ClientUserSession {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  plan: string;
  creditsRemaining: number;
  storageLimitMb: number;
  storageUsedMb: number;
  isDemo: boolean;
}

export interface PendingCheckoutPlan {
  planId: "pro" | "business";
  billingCycle: "monthly" | "yearly";
  credits: number;
}

interface AuthModalContextValue {
  isLoginModalOpen: boolean;
  pendingPrompt: string;
  nextPath: string;
  sessionUser: ClientUserSession | null;
  oauthConfigured: { google: boolean; github: boolean };
  demoAvailable: boolean;
  sessionLoading: boolean;
  setPendingPrompt: (prompt: string) => void;
  setPendingCheckout: (plan: PendingCheckoutPlan | null) => void;
  getPendingCheckout: () => PendingCheckoutPlan | null;
  openLoginModal: (prompt?: string, nextPath?: string) => void;
  closeLoginModal: () => void;
  refreshSession: () => Promise<ClientUserSession | null>;
  signOut: () => Promise<void>;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [pendingPrompt, setPendingPromptState] = useState("");
  const [nextPath, setNextPath] = useState("/studio");
  const [sessionUser, setSessionUser] = useState<ClientUserSession | null>(
    null
  );
  const [oauthConfigured, setOauthConfigured] = useState({
    google: false,
    github: false,
  });
  const [demoAvailable, setDemoAvailable] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/session", { cache: "no-store" });
      if (!res.ok) {
        setSessionUser(null);
        return null;
      }
      const data = (await res.json()) as {
        authenticated: boolean;
        oauthConfigured?: { google: boolean; github: boolean };
        demoAvailable?: boolean;
        user?: ClientUserSession | null;
      };
      if (data.oauthConfigured) {
        setOauthConfigured(data.oauthConfigured);
      }
      if (typeof data.demoAvailable === "boolean") {
        setDemoAvailable(data.demoAvailable);
      }
      const nextUser = data.authenticated ? data.user ?? null : null;
      setSessionUser(nextUser);
      return nextUser;
    } catch {
      return null;
    } finally {
      setSessionLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(PROMPT_STORAGE_KEY);
      if (saved) {
        setPendingPromptState(saved);
      }
    } catch {
      // Ignore storage errors
    }
    void refreshSession();
  }, [refreshSession]);

  const setPendingPrompt = useCallback((prompt: string) => {
    setPendingPromptState(prompt);
    try {
      if (prompt.trim()) {
        window.sessionStorage.setItem(PROMPT_STORAGE_KEY, prompt);
      } else {
        window.sessionStorage.removeItem(PROMPT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setPendingCheckout = useCallback((plan: PendingCheckoutPlan | null) => {
    try {
      if (plan) {
        window.sessionStorage.setItem(
          CHECKOUT_STORAGE_KEY,
          JSON.stringify(plan)
        );
      } else {
        window.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const getPendingCheckout = useCallback((): PendingCheckoutPlan | null => {
    try {
      const raw = window.sessionStorage.getItem(CHECKOUT_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as PendingCheckoutPlan;
    } catch {
      return null;
    }
  }, []);

  const openLoginModal = useCallback(
    (prompt?: string, targetPath = "/studio") => {
      if (typeof prompt === "string") {
        setPendingPrompt(prompt);
      }
      setNextPath(targetPath || "/studio");
      setIsLoginModalOpen(true);
    },
    [setPendingPrompt]
  );

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/demo", { method: "DELETE" });
      await fetch("/api/auth/sign-out", { method: "POST" }).catch(() => null);
    } finally {
      setSessionUser(null);
      await refreshSession();
    }
  }, [refreshSession]);

  return (
    <AuthModalContext.Provider
      value={{
        isLoginModalOpen,
        pendingPrompt,
        nextPath,
        sessionUser,
        oauthConfigured,
        demoAvailable,
        sessionLoading,
        setPendingPrompt,
        setPendingCheckout,
        getPendingCheckout,
        openLoginModal,
        closeLoginModal,
        refreshSession,
        signOut,
      }}
    >
      {children}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal(): AuthModalContextValue {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    throw new Error("useAuthModal must be used inside AuthModalProvider");
  }
  return ctx;
}
