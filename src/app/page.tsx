"use client";

import React from "react";
import { ArrowRight, Code2, Cpu, Layers } from "lucide-react";
import { MeshCanvas } from "@/components/MeshCanvas";
import { PromptBox } from "@/components/PromptBox";
import { ShowcaseDrawer } from "@/components/ShowcaseDrawer";

export default function HomePage() {
  const scrollToShowcase = () => {
    const el = document.getElementById("showcase");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <MeshCanvas className="min-h-[calc(100vh-16px)]">
      {/* Centered Hero Viewport (sized so the showcase drawer peeks up cleanly at the bottom) */}
      <section className="flex min-h-[calc(100vh-175px)] flex-col items-center justify-center px-4 pb-16 pt-20 sm:px-6 md:pt-24">
        {/* Top Floating Glass Pill Badge */}
        <button
          type="button"
          onClick={scrollToShowcase}
          className="group mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0F0F10]/60 py-1.5 pl-2 pr-4 text-[13px] font-medium text-zinc-100 shadow-lg backdrop-blur-md transition hover:border-white/25 hover:bg-[#0F0F10]/75"
        >
          <span className="flex items-center -space-x-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#1B1C1F] text-[#FACC15]">
              <Cpu className="h-2.5 w-2.5" />
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#1B1C1F] text-[#86EFAC]">
              <Code2 className="h-2.5 w-2.5" />
            </span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#1B1C1F] text-white">
              <Layers className="h-2.5 w-2.5" />
            </span>
          </span>
          <span>Explore Deducia Open-Source</span>
          <ArrowRight className="h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5" />
        </button>

        {/* Centered Hero Headline */}
        <h1 className="max-w-3xl text-center text-[32px] font-semibold leading-[1.15] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.35)] sm:text-[42px] md:text-[46px]">
          What will you build with Deducia?
        </h1>

        {/* Floating Dark Center Prompt Bar */}
        <div className="mt-7 w-full">
          <PromptBox />
        </div>
      </section>

      {/* Bottom Dark Rounded Showcase Drawer */}
      <ShowcaseDrawer />
    </MeshCanvas>
  );
}
