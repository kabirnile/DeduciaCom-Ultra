"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Home,
  Layers,
  LogIn,
  Mail,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import {
  BRAND_CONFIG,
  SIDEBAR_BOTTOM_ITEMS,
  SIDEBAR_TOP_ITEMS,
  type SidebarIconName,
} from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";

function renderSidebarIcon(icon: SidebarIconName) {
  const props = { className: "h-[15px] w-[15px] shrink-0", strokeWidth: 1.5 };
  switch (icon) {
    case "home":
      return <Home {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "package":
      return <Package {...props} />;
    case "mail":
      return <Mail {...props} />;
    case "file":
      return <FileText {...props} />;
  }
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { openLoginModal } = useAuthModal();
  const [collapsed, setCollapsed] = useState(false);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/services") {
      return pathname === "/services" || pathname.startsWith("/projects");
    }
    if (href === "/product") {
      return (
        pathname === "/product" ||
        pathname.startsWith("/product/") ||
        pathname.startsWith("/ecommerce")
      );
    }
    if (href === "/terms") {
      return pathname === "/terms" || pathname.startsWith("/privacy");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLink = (
    item: (typeof SIDEBAR_TOP_ITEMS)[number],
    isCompact: boolean,
    isMobile: boolean
  ) => {
    const active = isRouteActive(item.href);
    return (
      <Link
        key={item.id}
        href={item.href}
        onClick={isMobile ? onCloseMobile : undefined}
        title={isCompact ? item.label : undefined}
        className={`flex h-8 items-center rounded-lg px-2.5 text-[12px] font-medium tracking-[-0.01em] transition ${
          isCompact ? "justify-center" : "justify-start gap-2.5"
        } ${
          active
            ? "border border-white/[0.1] bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
        }`}
      >
        {renderSidebarIcon(item.icon)}
        {!isCompact && <span className="truncate">{item.label}</span>}
      </Link>
    );
  };

  const renderSidebarBody = (isCompact: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-[#09090B] text-zinc-300 select-none">
      {/* Top Brand Row + Primary Top Navigation Group */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className={`flex h-12 shrink-0 items-center border-b border-white/[0.06] px-2.5 ${
            isCompact ? "justify-center" : "justify-between"
          }`}
        >
          {!isCompact && (
            <Link
              href="/"
              onClick={isMobile ? onCloseMobile : undefined}
              className="flex items-center gap-2 overflow-hidden pl-0.5"
            >
              <Image
                src={BRAND_CONFIG.logoPath}
                alt="Deducia logo"
                width={20}
                height={20}
                className="h-5 w-5 shrink-0 object-contain"
                priority
              />
              <span className="whitespace-nowrap font-heading text-[13px] font-semibold tracking-[-0.01em] text-white">
                {BRAND_CONFIG.name}
              </span>
            </Link>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-[15px] w-[15px]" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
              title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
            >
              {isCompact ? (
                <PanelLeftOpen className="h-[15px] w-[15px]" strokeWidth={1.5} />
              ) : (
                <PanelLeftClose className="h-[15px] w-[15px]" strokeWidth={1.5} />
              )}
            </button>
          )}
        </div>

        {/* Compact Brand Emblem when Collapsed */}
        {isCompact && !isMobile && (
          <div className="flex justify-center pt-2.5">
            <Link
              href="/"
              title={BRAND_CONFIG.name}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] transition hover:border-white/20"
            >
              <Image
                src={BRAND_CONFIG.logoPath}
                alt="Deducia logo"
                width={18}
                height={18}
                className="h-[18px] w-[18px] object-contain"
                priority
              />
            </Link>
          </div>
        )}

        {/* Top Group: Home, Services, Product */}
        <nav
          aria-label="Primary navigation"
          className="flex-1 space-y-1 overflow-y-auto px-2 py-3"
        >
          {SIDEBAR_TOP_ITEMS.map((item) => renderNavLink(item, isCompact, isMobile))}
        </nav>
      </div>

      {/* Bottom Navigation Group (Contact, Policies) ABOVE Login Button */}
      <div className="shrink-0 space-y-1 border-t border-white/[0.06] p-2">
        <nav aria-label="Footer navigation" className="space-y-1">
          {SIDEBAR_BOTTOM_ITEMS.map((item) =>
            renderNavLink(item, isCompact, isMobile)
          )}
        </nav>

        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            openLoginModal(undefined, "google-github");
          }}
          title={isCompact ? "Login" : undefined}
          className={`mt-1 flex h-8 w-full items-center rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[12px] font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition hover:border-white/[0.18] hover:bg-white/[0.08] hover:text-white ${
            isCompact ? "justify-center" : "justify-center gap-2"
          }`}
        >
          <LogIn className="h-[14px] w-[14px] shrink-0" strokeWidth={1.5} />
          {!isCompact && <span>Login</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* 100% Static / Fixed Left Sidebar on Desktop */}
      <motion.aside
        aria-label="Sidebar navigation"
        initial={false}
        animate={{ width: collapsed ? 54 : 216 }}
        transition={{ type: "spring", stiffness: 280, damping: 30, mass: 0.85 }}
        className="hidden h-full shrink-0 overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#09090B] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] md:block"
      >
        {renderSidebarBody(collapsed, false)}
      </motion.aside>

      {/* Mobile Slide-Out Drawer (<768px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCloseMobile}
            className="fixed inset-0 z-50 bg-black/80 p-2.5 backdrop-blur-sm md:hidden"
          >
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              onClick={(event) => event.stopPropagation()}
              className="h-full w-[224px] overflow-hidden rounded-[20px] border border-white/[0.1] bg-[#09090B] shadow-2xl"
            >
              {renderSidebarBody(false, true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
