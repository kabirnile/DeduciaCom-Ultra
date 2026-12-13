"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { BRAND_CONFIG } from "@/config/navigation";
import { AuthModalProvider, useAuthModal } from "@/context/AuthModalContext";
import { Sidebar } from "@/components/Sidebar";
import { LoginModal } from "@/components/LoginModal";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openLoginModal } = useAuthModal();

  return (
    <div className="min-h-screen bg-[#0F0F10] text-white">
      {/* Persistent Hover-Expandable Sidebar */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Top Bar (<768px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.07] bg-[#0F0F10]/95 px-3 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#141416] text-zinc-200 hover:bg-white/10"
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
              {BRAND_CONFIG.domain}
            </span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => openLoginModal()}
          className="rounded-full border border-[#4ADE80]/30 bg-[#4ADE80]/15 px-3.5 py-1.5 text-xs font-semibold text-[#86EFAC]"
        >
          Login
        </button>
      </header>

      {/* Main Content Area — fixed left padding matches collapsed rail so hover expansion NEVER shifts content */}
      <main className="min-h-screen p-2 md:pl-[64px] md:pt-2 md:pr-2 md:pb-2">
        {children}
      </main>

      {/* Global Google & GitHub OAuth Gate Modal */}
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
