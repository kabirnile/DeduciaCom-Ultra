"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useScrollContainer } from "@/context/ScrollContainerContext";
import { Footer } from "@/components/Footer";
import { BRAND_CONFIG } from "@/config/navigation";

interface PageFrameProps {
  badge: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function PageFrame({
  badge,
  title,
  subtitle,
  action,
  children,
}: PageFrameProps) {
  const scrollRef = useScrollContainer();
  const { scrollYProgress } = useScroll({
    container: scrollRef ?? undefined,
  });
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="relative flex min-h-full flex-col bg-[#000000]">
      {/* Sticky Glass Top Header with Framer Motion Scroll Progress Line */}
      <div className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#000000]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-11 max-w-[1160px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2 text-[12px]">
            <span className="font-medium text-zinc-500">
              {BRAND_CONFIG.company}
            </span>
            <span className="text-zinc-700">/</span>
            <span className="font-medium text-zinc-200">{badge}</span>
          </div>
          <a
            href={`mailto:${BRAND_CONFIG.contactEmail}`}
            className="hidden text-[11.5px] text-zinc-400 transition hover:text-white sm:inline"
          >
            {BRAND_CONFIG.contactEmail}
          </a>
        </div>

        {/* Scroll Progress Line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0% 50%" }}
          className="h-[2px] w-full bg-gradient-to-r from-[#3B82F6] via-[#A855F7] to-[#EC4899]"
        />
      </div>

      {/* Subtle Ambient Top Radial Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-11 h-72 overflow-hidden"
      >
        <div
          className="absolute -top-32 left-[10%] h-64 w-[42%] rounded-full opacity-25 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(59, 130, 246, 0.5) 0%, transparent 72%)",
          }}
        />
        <div
          className="absolute -top-28 right-[10%] h-64 w-[44%] rounded-full opacity-25 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(236, 72, 153, 0.45) 0%, transparent 72%)",
          }}
        />
      </div>

      {/* Main Content Body with Generous Top Padding so Headings Never Clip */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] flex-1 px-5 pb-8 pt-8 sm:px-8 sm:pt-10">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
          className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-7 md:flex-row md:items-end"
        >
          <div>
            <span className="inline-flex h-6 items-center rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 text-[11px] font-medium text-zinc-300 backdrop-blur-md">
              {badge}
            </span>
            <h1 className="mt-3 font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-zinc-400">
              {subtitle}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </motion.header>

        <div className="mt-7">{children}</div>
      </div>

      {/* Global Sleek Footer */}
      <Footer />
    </div>
  );
}
