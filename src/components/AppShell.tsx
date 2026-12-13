"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Menu } from "lucide-react";
import { BRAND_CONFIG } from "@/config/navigation";
import { AuthModalProvider, useAuthModal } from "@/context/AuthModalContext";
import { Sidebar } from "@/components/Sidebar";
import { LoginModal } from "@/components/LoginModal";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openLoginModal } = useAuthModal();

  return (
    <div className="min-h-screen bg-[#000000] text-white">
      {/* Mobile Top Bar (<768px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#000000]/90 px-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-[#0B0B0D] text-zinc-200 hover:bg-white/10"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={BRAND_CONFIG.logoPath}
              alt="Deducia logo"
              width={22}
              height={22}
              className="h-[22px] w-[22px] object-contain"
            />
            <span className="text-sm font-semibold tracking-tight text-white">
              {BRAND_CONFIG.name}
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => openLoginModal()}
          className="rounded-full border border-white/[0.14] bg-white/[0.07] px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xl"
        >
          Login
        </button>
      </header>

      {/* Solid Pure Black Outer Frame with Rounded Sidebar & Converging Rounded Main Container */}
      <div className="flex min-h-[calc(100vh-56px)] gap-2.5 p-2.5 sm:gap-3 sm:p-3 md:min-h-screen">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <motion.main
          layout
          transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
          className="min-w-0 flex-1"
        >
          {children}
        </motion.main>
      </div>

      {/* Liquid-Glass Google & GitHub OAuth Gate Modal */}
      <LoginModal />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthModalProvider>
      <AppShellInner>{children}</AppShellInner>
    </AuthModalProvider>
  );
}
