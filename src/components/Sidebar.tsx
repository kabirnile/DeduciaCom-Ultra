"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  ChevronDown,
  ChevronUp,
  Code2,
  FileText,
  Home,
  LayoutGrid,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  BRAND_CONFIG,
  COMPANY_LEGAL_ITEMS,
  INDEXED_PROJECTS,
  NavIconName,
  PRIMARY_NAV_ITEMS,
} from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";

function renderNavIcon(icon: NavIconName, className = "h-[18px] w-[18px]") {
  switch (icon) {
    case "home":
      return <Home className={className} />;
    case "boxes":
      return <Boxes className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "layout":
      return <LayoutGrid className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "mail":
      return <Mail className={className} />;
    case "shield":
      return <ShieldCheck className={className} />;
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
  const [hovered, setHovered] = useState(false);
  const [showMoreProjects, setShowMoreProjects] = useState(false);

  const primaryProjects = INDEXED_PROJECTS.filter((p) => p.isPrimarySidebar);
  const extraProjects = INDEXED_PROJECTS.filter((p) => !p.isPrimarySidebar);
  const visibleProjects = showMoreProjects
    ? [...primaryProjects, ...extraProjects]
    : primaryProjects;

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderSidebarBody = (expanded: boolean, isMobile = false) => (
    <div className="flex h-full flex-col justify-between bg-[#141416] text-zinc-300 select-none">
      {/* Top & Scrollable Navigation */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand Header */}
        <div className="flex h-[56px] shrink-0 items-center justify-between px-3.5">
          <Link
            href="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <Image
                src={BRAND_CONFIG.logoPath}
                alt="Deducia logo"
                width={26}
                height={26}
                className="h-[26px] w-[26px] object-contain"
                priority
              />
            </div>
            <span
              className={`whitespace-nowrap text-[15px] font-semibold tracking-tight text-white transition-opacity duration-150 ${
                expanded ? "opacity-100" : "pointer-events-none w-0 opacity-0"
              }`}
            >
              {BRAND_CONFIG.domain}
            </span>
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Scrollable Nav Sections */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 py-2">
          {/* Primary Navigation Group */}
          <nav aria-label="Primary navigation" className="space-y-1">
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={isMobile ? onCloseMobile : undefined}
                  title={!expanded ? item.label : undefined}
                  className={`group flex h-9 items-center rounded-lg px-2.5 text-[13.5px] font-medium transition-colors ${
                    active
                      ? "bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
                      : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                  }`}
                >
                  <span className="flex w-5 shrink-0 items-center justify-center">
                    {renderNavIcon(item.icon, "h-[17px] w-[17px]")}
                  </span>
                  <span
                    className={`ml-3 whitespace-nowrap transition-opacity duration-150 ${
                      expanded ? "opacity-100" : "pointer-events-none w-0 overflow-hidden opacity-0"
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Indexed Projects Group */}
          <div className="mt-5">
            {expanded ? (
              <div className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wide text-zinc-500">
                Indexed Projects
              </div>
            ) : (
              <div className="mx-2 my-3 h-px bg-white/[0.07]" />
            )}

            <div className="space-y-1">
              {(expanded ? visibleProjects : primaryProjects.slice(0, 3)).map((project) => {
                const active = isRouteActive(project.href);
                return (
                  <Link
                    key={project.slug}
                    href={project.href}
                    onClick={isMobile ? onCloseMobile : undefined}
                    title={!expanded ? project.name : undefined}
                    className={`flex h-9 items-center rounded-lg px-2 text-[13px] transition-colors ${
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#202024] text-[10px] font-semibold text-zinc-300">
                      {project.badge}
                    </span>
                    <span
                      className={`ml-2.5 truncate transition-opacity duration-150 ${
                        expanded ? "opacity-100" : "pointer-events-none w-0 overflow-hidden opacity-0"
                      }`}
                    >
                      {project.name}
                    </span>
                  </Link>
                );
              })}

              {expanded && extraProjects.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowMoreProjects((prev) => !prev)}
                  className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-[12.5px] font-medium text-zinc-500 transition hover:bg-white/[0.04] hover:text-zinc-300"
                >
                  {showMoreProjects ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Show less</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      <span>Show more</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Company & Policies Group */}
          <div className="mt-5">
            {expanded ? (
              <div className="mb-1.5 px-2.5 text-[11px] font-medium tracking-wide text-zinc-500">
                Company &amp; Policies
              </div>
            ) : (
              <div className="mx-2 my-3 h-px bg-white/[0.07]" />
            )}

            <div className="space-y-1">
              {COMPANY_LEGAL_ITEMS.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={isMobile ? onCloseMobile : undefined}
                    title={!expanded ? item.label : undefined}
                    className={`flex h-9 items-center rounded-lg px-2.5 text-[13px] transition-colors ${
                      active
                        ? "bg-white/[0.09] text-white"
                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                    }`}
                  >
                    <span className="flex w-5 shrink-0 items-center justify-center">
                      {renderNavIcon(item.icon, "h-4 w-4")}
                    </span>
                    <span
                      className={`ml-3 whitespace-nowrap transition-opacity duration-150 ${
                        expanded ? "opacity-100" : "pointer-events-none w-0 overflow-hidden opacity-0"
                      }`}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Stack */}
      <div className="shrink-0 space-y-2.5 border-t border-white/[0.06] p-2.5">
        {expanded && (
          <button
            type="button"
            onClick={() => {
              if (isMobile) onCloseMobile();
              openLoginModal();
            }}
            className="group relative flex w-full items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-[#1B1C19] p-3 text-left transition hover:border-[#4ADE80]/35"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#FACC15]/12 via-[#4ADE80]/10 to-[#22C55E]/20 opacity-85 transition group-hover:opacity-100"
            />
            <div className="relative z-10 min-w-0">
              <div className="text-[12.5px] font-semibold text-white">
                Deducia Workspace
              </div>
              <div className="mt-0.5 truncate text-[11px] text-zinc-400">
                Launch app.deducia.com
              </div>
            </div>
            <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FACC15]/80 to-[#4ADE80]/90 text-[#09110A] shadow-md">
              <ArrowUpRight className="h-4 w-4 stroke-[2.25]" />
            </div>
          </button>
        )}

        {/* Prominent Login Button */}
        <button
          type="button"
          onClick={() => {
            if (isMobile) onCloseMobile();
            openLoginModal();
          }}
          title={!expanded ? "Login to Deducia" : undefined}
          className={`flex h-10 w-full items-center rounded-xl transition ${
            expanded
              ? "justify-center gap-2 border border-[#4ADE80]/30 bg-gradient-to-r from-[#EAB308]/20 via-[#4ADE80]/20 to-[#22C55E]/25 px-3 text-[13.5px] font-semibold text-white hover:border-[#4ADE80]/55 hover:from-[#EAB308]/30 hover:to-[#22C55E]/35"
              : "justify-center hover:bg-white/[0.06]"
          }`}
        >
          {expanded ? (
            <>
              <LogIn className="h-4 w-4 text-[#86EFAC]" />
              <span>Login</span>
            </>
          ) : (
            <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#202024] text-zinc-200">
              <LogIn className="h-3.5 w-3.5" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#141416] bg-[#4ADE80]" />
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Hover-Expandable Fixed Overlay Rail (never shifts or squishes main hero) */}
      <motion.aside
        aria-label="Sidebar navigation"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        initial={false}
        animate={{ width: hovered ? 260 : 60 }}
        transition={{ type: "spring", stiffness: 360, damping: 34 }}
        className={`fixed bottom-0 left-0 top-0 z-40 hidden overflow-hidden border-r bg-[#141416] md:block ${
          hovered
            ? "border-white/[0.11] shadow-[18px_0_48px_rgba(0,0,0,0.68)]"
            : "border-white/[0.06]"
        }`}
      >
        {renderSidebarBody(hovered, false)}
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
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm md:hidden"
          >
            <motion.aside
              initial={{ x: -270 }}
              animate={{ x: 0 }}
              exit={{ x: -270 }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              onClick={(event) => event.stopPropagation()}
              className="h-full w-[264px] border-r border-white/10 bg-[#141416] shadow-2xl"
            >
              {renderSidebarBody(true, true)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
