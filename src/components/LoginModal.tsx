"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Loader2, Sparkles, Terminal, X } from "lucide-react";
import { useAuthModal } from "@/context/AuthModalContext";
import { BRAND_CONFIG } from "@/config/navigation";
import { authClient } from "@/lib/auth-client";

export function GoogleIcon() {
  return (
    <svg className="h-[16px] w-[16px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function GitHubIcon() {
  return (
    <svg
      className="h-[16px] w-[16px] shrink-0 fill-current"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export function LoginModal() {
  const router = useRouter();
  const {
    isLoginModalOpen,
    pendingPrompt,
    nextPath,
    oauthConfigured,
    demoAvailable,
    closeLoginModal,
    refreshSession,
    setPendingPrompt,
  } = useAuthModal();
  const [loadingAction, setLoadingAction] = useState<
    "google" | "github" | "demo" | null
  >(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoginModalOpen) {
      setLoadingAction(null);
      setStatusToast(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLoginModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLoginModalOpen, closeLoginModal]);

  const computeCallbackUrl = () => {
    if (nextPath && nextPath !== "/studio") {
      return nextPath;
    }
    if (pendingPrompt.trim()) {
      return `/studio?initialPrompt=${encodeURIComponent(pendingPrompt.trim())}`;
    }
    return "/studio";
  };

  const handleSocialLogin = async (provider: "google" | "github") => {
    setStatusToast(null);
    const isConfigured =
      provider === "google" ? oauthConfigured.google : oauthConfigured.github;

    if (!isConfigured) {
      setStatusToast(
        `${
          provider === "google" ? "Google" : "GitHub"
        } OAuth keys are not yet configured in .env. Use "Continue as Demo Builder" below or add keys to launch.`
      );
      return;
    }

    try {
      setLoadingAction(provider);
      await authClient.signIn.social({
        provider,
        callbackURL: computeCallbackUrl(),
      });
    } catch (err) {
      setStatusToast(
        err instanceof Error ? err.message : "Failed to start OAuth sign-in."
      );
      setLoadingAction(null);
    }
  };

  const handleDemoLogin = async () => {
    setStatusToast(null);
    setLoadingAction("demo");
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setStatusToast(data.error || "Demo Builder session unavailable.");
        setLoadingAction(null);
        return;
      }

      await refreshSession();
      const target = computeCallbackUrl();
      setPendingPrompt("");
      closeLoginModal();
      router.push(target);
      router.refresh();
    } catch {
      setStatusToast("Could not start Demo Builder session.");
      setLoadingAction(null);
    }
  };

  return (
    <AnimatePresence>
      {isLoginModalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="deducia-login-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={closeLoginModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.94, y: 8, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[420px] overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#0B0B0E]/95 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_36px_96px_rgba(0,0,0,0.88)] backdrop-blur-2xl"
          >
            {/* Top Specular Rim Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#3B82F6]/85 via-[#A855F7]/80 to-[#EC4899]/85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#3B82F6]/20 via-[#A855F7]/20 to-[#EC4899]/20 blur-3xl"
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={closeLoginModal}
              aria-label="Close login modal"
              className="absolute right-4 top-4 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.06] text-zinc-400 transition hover:bg-white/[0.14] hover:text-white"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            {/* Centered Glowing Deducia Emblem & Title */}
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="relative mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.15] bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_28px_rgba(59,130,246,0.22)] backdrop-blur-xl">
                <Image
                  src={BRAND_CONFIG.logoPath}
                  alt="Deducia logo"
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                />
              </div>

              <h2
                id="deducia-login-title"
                className="font-heading text-[20px] font-semibold tracking-tight text-white"
              >
                Welcome to Deducia
              </h2>
              <p className="mt-1 text-[12.5px] text-zinc-400">
                Sign in to launch{" "}
                <span className="font-medium text-zinc-200">
                  deducia.com/studio
                </span>
              </p>

              {/* Prompt Preview Pill */}
              {pendingPrompt.trim().length > 0 && (
                <div className="mt-3.5 flex max-w-full items-center gap-1.5 rounded-full border border-[#EC4899]/30 bg-gradient-to-r from-[#3B82F6]/15 to-[#EC4899]/15 px-3 py-1 text-[11.5px] text-zinc-100 backdrop-blur-md">
                  <Sparkles className="h-3 w-3 shrink-0 text-[#F472B6]" />
                  <span className="truncate">
                    Prompt: &ldquo;{pendingPrompt.trim()}&rdquo;
                  </span>
                </div>
              )}
            </div>

            {/* Strictly Two Horizontal Buttons in One Row: Google & GitHub */}
            <div className="relative z-10 mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loadingAction !== null}
                onClick={() => handleSocialLogin("google")}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-2.5 text-[12.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingAction === "google" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
                ) : (
                  <GoogleIcon />
                )}
                <span className="whitespace-nowrap">Login with Google</span>
              </button>

              <button
                type="button"
                disabled={loadingAction !== null}
                onClick={() => handleSocialLogin("github")}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-2.5 text-[12.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingAction === "github" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
                ) : (
                  <GitHubIcon />
                )}
                <span className="whitespace-nowrap">Login with GitHub</span>
              </button>
            </div>

            {/* Dev/Demo Fallback when OAuth Keys Are Empty */}
            {demoAvailable && (
              <div className="relative z-10 mt-3.5">
                <button
                  type="button"
                  disabled={loadingAction !== null}
                  onClick={handleDemoLogin}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-blue-400/25 bg-gradient-to-r from-[#3B82F6]/15 to-[#EC4899]/15 px-3 text-[12px] font-medium text-blue-100 transition hover:border-blue-400/45 hover:brightness-110 disabled:opacity-60"
                >
                  {loadingAction === "demo" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Terminal className="h-3.5 w-3.5 text-blue-300" />
                  )}
                  <span>Continue as Demo Builder</span>
                </button>
              </div>
            )}

            {/* Inline Glass Status Toast */}
            <AnimatePresence>
              {statusToast && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ type: "spring", stiffness: 280, damping: 26 }}
                  className="relative z-10 mt-4 flex items-start gap-2 rounded-xl border border-[#3B82F6]/35 bg-gradient-to-r from-[#3B82F6]/15 to-[#EC4899]/10 px-3 py-2 text-left text-[11.5px] leading-relaxed text-blue-100 backdrop-blur-xl"
                >
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
                  <span>{statusToast}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Legal Caption */}
            <p className="relative z-10 mt-5 text-center text-[11px] leading-relaxed text-zinc-500">
              By continuing, you agree to Deducia, Inc.&apos;s{" "}
              <Link
                href="/terms"
                onClick={closeLoginModal}
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-2 transition hover:text-white"
              >
                Policies
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                onClick={closeLoginModal}
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-2 transition hover:text-white"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
