"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import { BRAND_CONFIG } from "@/config/navigation";
import { AuthModalProvider, useAuthModal } from "@/context/AuthModalContext";
import { ScrollContainerProvider } from "@/context/ScrollContainerContext";
import { Sidebar } from "@/components/Sidebar";
import { LoginModal } from "@/components/LoginModal";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openLoginModal, sessionUser } = useAuthModal();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [pathname]);

  const isStudioRoute = pathname.startsWith("/studio");
  const showFloatingBadge = pathname !== "/" && !isStudioRoute;

  return (
    <div className="flex h-screen w-screen flex-col gap-2.5 overflow-hidden bg-[#000000] p-2.5 text-white md:flex-row">
      {/* Mobile Top Header (<768px, hidden on Studio which has its own toolbar) */}
      {!isStudioRoute && (
        <header className="flex h-11 shrink-0 items-center justify-between rounded-[16px] border border-white/[0.08] bg-[#09090B] px-3 md:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08]"
            >
              <Menu className="h-[15px] w-[15px]" strokeWidth={1.5} />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <Image
                src={BRAND_CONFIG.logoPath}
                alt="Deducia logo"
                width={18}
                height={18}
                className="h-[18px] w-[18px] object-contain"
              />
              <span className="font-heading text-[13px] font-semibold tracking-tight text-white">
                {BRAND_CONFIG.name}
              </span>
            </Link>
          </div>

          {sessionUser ? (
            <Link
              href="/studio"
              className="flex h-7 items-center rounded-lg border border-blue-400/30 bg-gradient-to-r from-[#3B82F6]/20 to-[#EC4899]/20 px-3 text-[12px] font-medium text-white"
            >
              Studio
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openLoginModal(undefined, "/studio")}
              className="h-7 rounded-lg border border-white/[0.12] bg-white/[0.05] px-3 text-[12px] font-medium text-white"
            >
              Login
            </button>
          )}
        </header>
      )}

      {/* Static Fixed Left Sidebar across marketing/info pages */}
      {!isStudioRoute && (
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Scrollable Inner Right-Hand Rounded Page Container */}
      <ScrollContainerProvider scrollRef={scrollRef}>
        <main
          ref={scrollRef}
          className={`relative h-full min-w-0 flex-1 rounded-[20px] border border-white/[0.08] bg-[#000000] ${
            isStudioRoute ? "overflow-hidden" : "overflow-y-auto overflow-x-hidden"
          }`}
        >
          {children}
        </main>
      </ScrollContainerProvider>

      {/* Floating "Made with Deducia" Button (Inner marketing/info pages only) */}
      {showFloatingBadge && (
        <button
          type="button"
          onClick={() => {
            if (sessionUser) {
              router.push("/studio");
            } else {
              openLoginModal(undefined, "/studio");
            }
          }}
          className="fixed bottom-5 right-5 z-40 inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.14] bg-[#09090B]/88 px-3.5 text-[12px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_36px_rgba(0,0,0,0.85)] backdrop-blur-2xl transition hover:border-white/30 hover:bg-[#121216]"
        >
          <Image
            src={BRAND_CONFIG.logoPath}
            alt="Deducia logo"
            width={15}
            height={15}
            className="h-[15px] w-[15px] object-contain"
          />
          <span>Made with Deducia</span>
        </button>
      )}

      {/* Global Better Auth 2-Button Google + GitHub Modal */}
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
