"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  Home,
  LogIn,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Store,
  X,
} from "lucide-react";
import {
  BRAND_CONFIG,
  FOOTER_NAV_ITEMS,
  PRIMARY_NAV_ITEMS,
  PRODUCT_CATEGORIES,
  type SidebarIconName,
} from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";

function renderSidebarIcon(icon: SidebarIconName, className = "h-[17px] w-[17px]") {
  switch (icon) {
    case "home":
      return <Home className={className} />;
    case "store":
      return <Store className={className} />;
    case "mail":
      return <Mail className={className} />;
    case "file":
      return <FileText className={className} />;
  }
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { openLoginModal } = useAuthModal();
  const [isOpen, setIsOpen] = useState(false);
  const suppressHoverRef = useRef(false);

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleMouseEnter = () => {
    if (!suppressHoverRef.current && !isOpen) {
      setIsOpen(true);
    }
  };

  const handleMouseLeave = () => {
    // Sticky behavior: NEVER closes on mouse leave! Only clears manual-collapse guard.
    suppressHoverRef.current = false;
  };

  const handleExplicitToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (!next) {
        suppressHoverRef.current = true;
      }
      return next;
    });
  };

  const renderSidebarContent = (expanded: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between text-zinc-300 select-none">
      {/* Top & Main Navigation */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Top Header: Deducia Logo + Wordmark + Explicit Top-Right Toggle Icon */}
        <div
          className={`flex h-[60px] shrink-0 items-center px-3 ${
            expanded ? "justify-between" : "justify-center"
          }`}
        >
          <Link
            href="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04]">
              <Image
                src={BRAND_CONFIG.logoPath}
                alt="Deducia logo"
                width={22}
                height={22}
                className="h-[22px] w-[22px] object-contain"
                priority
              />
            </div>
            {expanded && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.16 }}
                className="whitespace-nowrap text-[15px] font-semibold tracking-tight text-white"
              >
                {BRAND_CONFIG.name}
              </motion.span>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-400 transition hover:bg-white/[0.1] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            expanded && (
              <button
                type="button"
                onClick={handleExplicitToggle}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.1] hover:text-white"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Scrollable Nav Items */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-2">
          {/* Expand button when collapsed for accessibility/click toggle */}
          {!isMobile && !expanded && (
            <button
              type="button"
              onClick={handleExplicitToggle}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="mb-2 flex h-9 w-full items-center justify-center rounded-xl text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
            >
              <PanelLeftOpen className="h-[17px] w-[17px]" />
            </button>
          )}

          {/* Primary Navigation (Home) */}
          <nav aria-label="Primary navigation" className="space-y-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={isMobile ? onCloseMobile : undefined}
                  title={!expanded ? item.label : undefined}
                  className={`flex h-10 items-center rounded-xl px-2.5 text-[13.5px] font-medium transition ${
                    expanded ? "justify-start" : "justify-center"
                  } ${
                    active
                      ? "border border-white/[0.12] bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                      : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                  }`}
                >
                  <span className="flex shrink-0 items-center justify-center">
                    {renderSidebarIcon(item.icon)}
                  </span>
                  {expanded && (
                    <span className="ml-3 whitespace-nowrap">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Modular Products Section */}
          <div className="mt-5">
            {expanded ? (
              <div className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Products
              </div>
            ) : (
              <div className="mx-2 my-3 h-px bg-white/[0.07]" />
            )}

            <div className="space-y-1">
              {PRODUCT_CATEGORIES.map((category) => {
                const active = isRouteActive(category.href);
                return (
                  <Link
                    key={category.id}
                    href={category.href}
                    onClick={isMobile ? onCloseMobile : undefined}
                    title={!expanded ? category.label : undefined}
                    className={`flex h-10 items-center rounded-xl px-2.5 text-[13.5px] font-medium transition ${
                      expanded ? "justify-between" : "justify-center"
                    } ${
                      active
                        ? "border border-white/[0.14] bg-gradient-to-r from-[#3B82F6]/20 to-[#EC4899]/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                        : "border border-transparent text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center">
                      <span className="flex shrink-0 items-center justify-center">
                        {renderSidebarIcon(category.icon)}
                      </span>
                      {expanded && (
                        <span className="ml-3 whitespace-nowrap">
                          {category.label}
                        </span>
                      )}
                    </span>

                    {expanded && category.badge && (
                      <span className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/15 px-2 py-0.5 text-[10px] font-semibold text-pink-200">
                        {category.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Bottom Footer: Contact, Policies & Liquid-Glass Login */}
      <div className="shrink-0 space-y-1 border-t border-white/[0.07] p-2.5">
        {FOOTER_NAV_ITEMS.map((item) => {
          const active = isRouteActive(item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={isMobile ? onCloseMobile : undefined}
              title={!expanded ? item.label : undefined}
              className={`flex h-9 items-center rounded-xl px-2.5 text-[13px] transition ${
                expanded ? "justify-start" : "justify-center"
              } ${
                active
                  ? "bg-white/[0.09] text-white"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
              }`}
            >
              <span className="flex shrink-0 items-center justify-center">
                {renderSidebarIcon(item.icon, "h-4 w-4")}
              </span>
              {expanded && (
                <span className="ml-3 whitespace-nowrap">{item.label}</span>
              )}
            </Link>
          );
        })}

        {/* Subtle Liquid-Glass Login Button */}
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            openLoginModal();
          }}
          title={!expanded ? "Login to Deducia" : undefined}
          className={`mt-1.5 flex h-10 w-full items-center rounded-xl border border-white/[0.1] bg-white/[0.05] text-[13.5px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.1] ${
            expanded ? "justify-center gap-2 px-3" : "justify-center"
          }`}
        >
          <LogIn className="h-4 w-4 shrink-0 text-zinc-200" />
          {expanded && <span>Login</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Hover-to-Open Sidebar Inside Solid Black Frame */}
      <motion.aside
        aria-label="Sidebar navigation"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        initial={false}
        animate={{ width: isOpen ? 260 : 64 }}
        transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
        className="sticky top-2.5 hidden h-[calc(100vh-20px)] shrink-0 overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0B0B0D]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:top-3 sm:h-[calc(100vh-24px)] md:block"
      >
        {renderSidebarContent(isOpen, false)}
      </motion.aside>

      {/* Mobile Slide-Out Drawer (<768px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onCloseMobile}
            className="fixed inset-0 z-50 bg-black/75 p-2.5 backdrop-blur-sm md:hidden"
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
              onClick={(event) => event.stopPropagation()}
              className="h-full w-[264px] overflow-hidden rounded-[24px] border border-white/[0.1] bg-[#0B0B0D]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_70px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
            >
              {renderSidebarContent(true, true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
