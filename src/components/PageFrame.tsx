"use client";

import React from "react";
import { motion } from "framer-motion";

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
  return (
    <motion.div
      initial={{ opacity: 0.92, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
      className="relative min-h-[calc(100vh-80px)] overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#0B0B0D] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_80px_rgba(0,0,0,0.85)] md:min-h-[calc(100vh-24px)]"
    >
      {/* Subtle Top Royal-Blue to Rose-Pink Ambient Header Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden"
      >
        <div
          className="absolute -top-28 left-[8%] h-64 w-[46%] rounded-full opacity-35 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(59, 130, 246, 0.6) 0%, transparent 72%)",
          }}
        />
        <div
          className="absolute -top-24 right-[8%] h-64 w-[48%] rounded-full opacity-35 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(236, 72, 153, 0.58) 0%, transparent 72%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B0B0D] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 py-10 sm:px-8 md:py-14">
        <header className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center rounded-full border border-white/[0.14] bg-gradient-to-r from-[#3B82F6]/15 to-[#EC4899]/15 px-3.5 py-1 text-[11.5px] font-medium tracking-wide text-blue-200 backdrop-blur-md">
              {badge}
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-zinc-400">
              {subtitle}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>

        <div className="mt-8">{children}</div>
      </div>
    </motion.div>
  );
}
