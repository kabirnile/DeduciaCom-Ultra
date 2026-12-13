"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "deducia_pending_prompt";

export type LoginModalMode = "google-github" | "google-apple";

interface AuthModalContextValue {
  isLoginModalOpen: boolean;
  authMode: LoginModalMode;
  pendingPrompt: string;
  setPendingPrompt: (prompt: string) => void;
  openLoginModal: (prompt?: string, mode?: LoginModalMode) => void;
  closeLoginModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<LoginModalMode>("google-github");
  const [pendingPrompt, setPendingPromptState] = useState("");

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        setPendingPromptState(saved);
      }
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }, []);

  const setPendingPrompt = useCallback((prompt: string) => {
    setPendingPromptState(prompt);
    try {
      if (prompt.trim()) {
        window.sessionStorage.setItem(STORAGE_KEY, prompt);
      } else {
        window.sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const openLoginModal = useCallback(
    (prompt?: string, mode: LoginModalMode = "google-github") => {
      if (typeof prompt === "string") {
        setPendingPrompt(prompt);
      }
      setAuthMode(mode);
      setIsLoginModalOpen(true);
    },
    [setPendingPrompt]
  );

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
  }, []);

  return (
    <AuthModalContext.Provider
      value={{
        isLoginModalOpen,
        authMode,
        pendingPrompt,
        setPendingPrompt,
        openLoginModal,
        closeLoginModal,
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
