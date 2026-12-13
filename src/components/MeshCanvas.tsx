"use client";

import React from "react";
import { motion } from "framer-motion";

interface MeshCanvasProps {
  children: React.ReactNode;
  className?: string;
}

export function MeshCanvas({ children, className = "" }: MeshCanvasProps) {
  return (
    <motion.div
      initial={{ opacity: 0.92, scale: 0.995 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
      className={`relative overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#090d16] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_80px_rgba(0,0,0,0.85)] ${className}`}
    >
      {/* Blue-Above to Pinkish-Below Luminous Atmospheric Mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Base midnight-indigo to electric-blue to rose-pink foundation */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #090d16 0%, #101c3a 16%, #1d4ed8 34%, #4f46e5 50%, #db2777 72%, #ec4899 88%, #be185d 100%)",
          }}
        />

        {/* Upper-left luminous royal blue aura */}
        <div
          className="absolute -left-[14%] top-[6%] h-[56%] w-[72%] rounded-full opacity-95 blur-[110px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(59, 130, 246, 0.85) 0%, rgba(37, 99, 235, 0.65) 42%, rgba(29, 78, 216, 0.25) 75%, transparent 100%)",
          }}
        />

        {/* Upper-right bright electric blue bloom */}
        <div
          className="absolute -right-[12%] top-[4%] h-[58%] w-[68%] rounded-full opacity-90 blur-[115px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(96, 165, 250, 0.72) 0%, rgba(37, 99, 235, 0.62) 40%, rgba(29, 78, 216, 0.22) 74%, transparent 100%)",
          }}
        />

        {/* Center indigo-violet horizon bridge */}
        <div
          className="absolute left-[18%] top-[28%] h-[40%] w-[64%] rounded-full opacity-80 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(59, 130, 246, 0.62) 0%, rgba(168, 85, 247, 0.38) 54%, transparent 100%)",
          }}
        />

        {/* Lower-left vibrant rose-pink glow */}
        <div
          className="absolute -left-[10%] top-[46%] h-[64%] w-[74%] rounded-full opacity-95 blur-[110px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(244, 114, 182, 0.86) 0%, rgba(236, 72, 153, 0.72) 44%, rgba(219, 39, 119, 0.34) 76%, transparent 100%)",
          }}
        />

        {/* Lower-right glowing rose-magenta bloom */}
        <div
          className="absolute -right-[10%] top-[48%] h-[66%] w-[72%] rounded-full opacity-95 blur-[115px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(244, 63, 94, 0.78) 0%, rgba(236, 72, 153, 0.76) 44%, rgba(219, 39, 119, 0.36) 76%, transparent 100%)",
          }}
        />

        {/* Deep midnight-indigo top edge vignette so pure white headline pops cleanly */}
        <div
          className="absolute inset-x-0 top-0 h-[42%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(9, 13, 22, 0.9) 0%, rgba(9, 13, 22, 0.45) 50%, rgba(9, 13, 22, 0) 100%)",
          }}
        />

        {/* Subtle bottom grounding edge */}
        <div
          className="absolute inset-x-0 bottom-0 h-[18%]"
          style={{
            background:
              "linear-gradient(0deg, rgba(12, 8, 16, 0.34) 0%, rgba(12, 8, 16, 0) 100%)",
          }}
        />

        {/* Silky analog SVG noise grain to prevent gradient banding */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.04] mix-blend-overlay"
          xmlns="http://www.w3.org/2000/svg"
        >
          <filter id="deducia-blue-pink-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#deducia-blue-pink-noise)" />
        </svg>
      </div>

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
