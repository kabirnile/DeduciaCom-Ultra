"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Globe, Layers, Store } from "lucide-react";
import { MeshCanvas } from "@/components/MeshCanvas";
import { PromptBox } from "@/components/PromptBox";

export default function HomePage() {
  return (
    <MeshCanvas className="flex min-h-[calc(100vh-80px)] flex-col justify-center md:min-h-[calc(100vh-24px)]">
      {/* Centered Hero with Completely Clean, Vacant Lower Canvas */}
      <section className="flex flex-col items-center justify-center px-4 pb-28 pt-16 sm:px-6 md:pb-36 md:pt-12">
        {/* Top Floating Liquid-Crystal Glass Pill */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
        >
          <Link
            href="/ecommerce"
            className="group mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-[#0B0B0E]/65 py-1.5 pl-2 pr-4 text-[13px] font-medium text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl transition hover:border-white/25 hover:bg-[#0B0B0E]/80"
          >
            <span className="flex items-center -space-x-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#12141E] text-blue-400">
                <Store className="h-2.5 w-2.5" />
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#18121E] text-pink-400">
                <Globe className="h-2.5 w-2.5" />
              </span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#141418] text-white">
                <Layers className="h-2.5 w-2.5" />
              </span>
            </span>
            <span>Explore Deducia E-Commerce</span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        {/* Centered Hero Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 28,
            mass: 0.9,
            delay: 0.04,
          }}
          className="max-w-3xl text-center text-[32px] font-semibold leading-[1.15] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.38)] sm:text-[42px] md:text-[46px]"
        >
          What will you build with Deducia?
        </motion.h1>

        {/* Floating Liquid-Crystal Center Prompt Bar */}
        <div className="mt-7 w-full">
          <PromptBox />
        </div>
      </section>
    </MeshCanvas>
  );
}
