"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Loader2, Sparkles, X } from "lucide-react";
import { useAuthModal } from "@/context/AuthModalContext";
import { BRAND_CONFIG } from "@/config/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function GoogleIcon() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

function GitHubIcon() {
  return (
    <svg
      className="h-[18px] w-[18px] shrink-0 fill-current"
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
  const { isLoginModalOpen, pendingPrompt, closeLoginModal } = useAuthModal();
  const [loadingProvider, setLoadingProvider] = useState<"google" | "github" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoginModalOpen) {
      setLoadingProvider(null);
      setNotice(null);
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

  async function handleOAuthLogin(provider: "google" | "github") {
    setNotice(null);

    if (!isSupabaseConfigured()) {
      setNotice(
        "OAuth ready — add Supabase Google & GitHub keys in .env.local to redirect to app.deducia.com"
      );
      return;
    }

    try {
      setLoadingProvider(provider);
      const supabase = createClient();
      const callbackBase = `${window.location.origin}/auth/callback`;
      const redirectTo = pendingPrompt.trim()
        ? `${callbackBase}?prompt=${encodeURIComponent(pendingPrompt.trim())}`
        : callbackBase;

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo,
        },
      });

      if (error) {
        setNotice(error.message);
        setLoadingProvider(null);
      }
    } catch {
      setNotice(
        "OAuth ready — add Supabase Google & GitHub keys in .env.local to redirect to app.deducia.com"
      );
      setLoadingProvider(null);
    }
  }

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={closeLoginModal}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[440px] overflow-hidden rounded-[24px] border border-white/10 bg-[#141416]/95 p-7 shadow-[0_30px_90px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          >
            {/* Subtle yellow-to-green top ambient border glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#FACC15]/80 via-[#86EFAC]/90 to-[#22C55E]/80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FACC15]/15 via-[#4ADE80]/20 to-[#22C55E]/15 blur-3xl"
            />

            {/* Close Button */}
            <button
              type="button"
              onClick={closeLoginModal}
              aria-label="Close login modal"
              className="absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="relative flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#1A1A1D] shadow-inner">
                <Image
                  src={BRAND_CONFIG.logoPath}
                  alt="Deducia logo"
                  width={34}
                  height={34}
                  className="h-[34px] w-[34px] object-contain"
                />
              </div>

              <h2
                id="deducia-login-title"
                className="text-[22px] font-semibold tracking-tight text-white"
              >
                Welcome to Deducia
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Sign in to continue to{" "}
                <span className="font-medium text-zinc-200">app.deducia.com</span>
              </p>

              {/* Pending Prompt Preview Pill */}
              {pendingPrompt.trim().length > 0 && (
                <div className="mt-4 flex max-w-full items-center gap-2 rounded-full border border-[#4ADE80]/25 bg-[#4ADE80]/10 px-3.5 py-1.5 text-xs text-[#BBF7D0]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                  <span className="truncate">
                    Prompt: &ldquo;{pendingPrompt.trim()}&rdquo;
                  </span>
                </div>
              )}
            </div>

            {/* Strictly 2 Horizontal Buttons: Google & GitHub */}
            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={loadingProvider !== null}
                onClick={() => handleOAuthLogin("google")}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1E1E22] px-3 text-[13.5px] font-medium text-white transition hover:border-white/20 hover:bg-[#26262B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingProvider === "google" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
                ) : (
                  <GoogleIcon />
                )}
                <span className="whitespace-nowrap">Login with Google</span>
              </button>

              <button
                type="button"
                disabled={loadingProvider !== null}
                onClick={() => handleOAuthLogin("github")}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1E1E22] px-3 text-[13.5px] font-medium text-white transition hover:border-white/20 hover:bg-[#26262B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingProvider === "github" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
                ) : (
                  <GitHubIcon />
                )}
                <span className="whitespace-nowrap">Login with GitHub</span>
              </button>
            </div>

            {/* Inline OAuth Configuration Notice */}
            {notice && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FACC15]/30 bg-[#FACC15]/10 px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#FEF08A]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FACC15]" />
                <span>{notice}</span>
              </div>
            )}

            {/* Legal Caption */}
            <p className="mt-6 text-center text-[11.5px] leading-relaxed text-zinc-500">
              By continuing, you agree to Deducia&apos;s{" "}
              <Link
                href="/terms"
                onClick={closeLoginModal}
                className="text-zinc-300 underline decoration-zinc-600 underline-offset-2 transition hover:text-white"
              >
                Terms &amp; Policies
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
