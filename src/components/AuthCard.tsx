"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Info, Loader2, Terminal } from "lucide-react";
import { BRAND_CONFIG } from "@/config/navigation";
import { authClient } from "@/lib/auth-client";
import { useAuthModal } from "@/context/AuthModalContext";
import { GitHubIcon, GoogleIcon } from "@/components/LoginModal";

export function AuthCard({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { oauthConfigured, demoAvailable, refreshSession, pendingPrompt } =
    useAuthModal();

  const [loadingAction, setLoadingAction] = useState<
    "google" | "github" | "demo" | null
  >(null);
  const [notice, setNotice] = useState<string | null>(null);

  const nextParam = searchParams.get("next")?.trim();
  const callbackURL =
    nextParam && nextParam.startsWith("/")
      ? nextParam
      : pendingPrompt.trim()
        ? `/studio?initialPrompt=${encodeURIComponent(pendingPrompt.trim())}`
        : "/studio";

  const handleOAuth = async (provider: "google" | "github") => {
    setNotice(null);
    const configured =
      provider === "google" ? oauthConfigured.google : oauthConfigured.github;

    if (!configured) {
      setNotice(
        `${
          provider === "google" ? "Google" : "GitHub"
        } OAuth keys are not yet configured in .env. Use "Continue as Demo Builder" below or add keys to sign in.`
      );
      return;
    }

    try {
      setLoadingAction(provider);
      await authClient.signIn.social({
        provider,
        callbackURL,
      });
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "OAuth sign-in failed.");
      setLoadingAction(null);
    }
  };

  const handleDemoBuilder = async () => {
    setNotice(null);
    setLoadingAction("demo");
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setNotice(data.error || "Demo Builder session unavailable.");
        setLoadingAction(null);
        return;
      }
      await refreshSession();
      router.push(callbackURL);
      router.refresh();
    } catch {
      setNotice("Could not initialize Demo Builder session.");
      setLoadingAction(null);
    }
  };

  const isSignup = mode === "signup";

  return (
    <div className="relative flex min-h-full flex-col items-center justify-center bg-[#000000] px-4 py-12">
      {/* Subtle Blue-to-Pink Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute left-1/4 top-1/4 h-72 w-72 rounded-full opacity-20 blur-[110px]"
          style={{
            background: "radial-gradient(circle, #3B82F6 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full opacity-20 blur-[110px]"
          style={{
            background: "radial-gradient(circle, #EC4899 0%, transparent 70%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="relative z-10 w-full max-w-[430px] overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#0B0B0E]/92 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_28px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#3B82F6]/85 via-[#A855F7]/80 to-[#EC4899]/85"
        />

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11.5px] text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Back to deducia.com</span>
        </Link>

        <div className="mt-5 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.15] bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            <Image
              src={BRAND_CONFIG.logoPath}
              alt="Deducia logo"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
            />
          </div>

          <h1 className="font-heading text-[22px] font-semibold tracking-tight text-white">
            {isSignup ? "Create your Deducia account" : "Sign in to Deducia"}
          </h1>
          <p className="mt-1.5 text-[12.5px] text-zinc-400">
            {isSignup
              ? "Start free with 25 monthly credits and 1 GB cloud workspace storage"
              : "Continue directly to Deducia Studio on deducia.com/studio"}
          </p>
        </div>

        {/* Strictly Two Horizontal Buttons: Google & GitHub */}
        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => handleOAuth("google")}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-2.5 text-[12.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-white/25 hover:bg-white/[0.12] disabled:opacity-60"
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
            onClick={() => handleOAuth("github")}
            className="flex h-10 items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] px-2.5 text-[12.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-white/25 hover:bg-white/[0.12] disabled:opacity-60"
          >
            {loadingAction === "github" ? (
              <Loader2 className="h-4 w-4 animate-spin text-zinc-300" />
            ) : (
              <GitHubIcon />
            )}
            <span className="whitespace-nowrap">Login with GitHub</span>
          </button>
        </div>

        {demoAvailable && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={handleDemoBuilder}
            className="mt-3.5 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-blue-400/25 bg-gradient-to-r from-[#3B82F6]/15 to-[#EC4899]/15 px-3 text-[12px] font-medium text-blue-100 transition hover:border-blue-400/45 hover:brightness-110 disabled:opacity-60"
          >
            {loadingAction === "demo" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Terminal className="h-3.5 w-3.5 text-blue-300" />
            )}
            <span>Continue as Demo Builder</span>
          </button>
        )}

        {notice && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#3B82F6]/35 bg-gradient-to-r from-[#3B82F6]/15 to-[#EC4899]/10 px-3 py-2 text-[11.5px] leading-relaxed text-blue-100">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
            <span>{notice}</span>
          </div>
        )}

        <div className="mt-6 border-t border-white/[0.07] pt-4 text-center text-[12px] text-zinc-400">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-white underline decoration-zinc-600 underline-offset-2"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to Deducia?{" "}
              <Link
                href="/signup"
                className="font-medium text-white underline decoration-zinc-600 underline-offset-2"
              >
                Create an account
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
