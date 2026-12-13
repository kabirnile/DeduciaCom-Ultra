import React from "react";

interface MeshCanvasProps {
  children: React.ReactNode;
  className?: string;
}

export function MeshCanvas({ children, className = "" }: MeshCanvasProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#10120c] ${className}`}
    >
      {/* Atmospheric Yellow-Above to Light-Green-Below Luminous Mesh Layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Base vertical tonal foundation */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #13140d 0%, #26250f 16%, #746414 33%, #80a828 48%, #34c76b 68%, #22c55e 85%, #166534 100%)",
          }}
        />

        {/* Upper-left warm golden-yellow bloom */}
        <div
          className="absolute -left-[12%] top-[8%] h-[58%] w-[68%] rounded-full opacity-90 blur-[105px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(254, 240, 138, 0.72) 0%, rgba(250, 204, 21, 0.62) 38%, rgba(234, 179, 8, 0.28) 68%, transparent 100%)",
          }}
        />

        {/* Upper-right luminous golden-lime bloom */}
        <div
          className="absolute -right-[10%] top-[6%] h-[56%] w-[64%] rounded-full opacity-85 blur-[110px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(250, 204, 21, 0.72) 0%, rgba(234, 179, 8, 0.52) 42%, rgba(163, 230, 53, 0.22) 72%, transparent 100%)",
          }}
        />

        {/* Center warm sunlight bridge behind the prompt box */}
        <div
          className="absolute left-[18%] top-[22%] h-[42%] w-[64%] rounded-full opacity-80 blur-[95px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(254, 240, 138, 0.58) 0%, rgba(234, 179, 8, 0.35) 52%, transparent 100%)",
          }}
        />

        {/* Lower luminous light-green & mint-emerald aura */}
        <div
          className="absolute -left-[8%] top-[44%] h-[62%] w-[72%] rounded-full opacity-95 blur-[105px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(134, 239, 172, 0.78) 0%, rgba(74, 222, 128, 0.66) 44%, rgba(34, 197, 94, 0.32) 76%, transparent 100%)",
          }}
        />

        {/* Lower-right fresh emerald-mint glow wrapping the showcase drawer */}
        <div
          className="absolute -right-[10%] top-[46%] h-[64%] w-[70%] rounded-full opacity-95 blur-[110px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(74, 222, 128, 0.85) 0%, rgba(134, 239, 172, 0.56) 42%, rgba(34, 197, 94, 0.35) 74%, transparent 100%)",
          }}
        />

        {/* Deep subtle top vignette so pure white headline & glass pill remain razor-sharp */}
        <div
          className="absolute inset-x-0 top-0 h-[44%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(12, 13, 10, 0.88) 0%, rgba(16, 17, 12, 0.52) 48%, rgba(16, 17, 12, 0) 100%)",
          }}
        />

        {/* Soft bottom grounding vignette behind the showcase edge */}
        <div
          className="absolute inset-x-0 bottom-0 h-[28%]"
          style={{
            background:
              "linear-gradient(0deg, rgba(10, 15, 12, 0.62) 0%, rgba(10, 15, 12, 0) 100%)",
          }}
        />

        {/* Micro-grain SVG noise overlay to eliminate gradient banding */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.045] mix-blend-overlay"
          xmlns="http://www.w3.org/2000/svg"
        >
          <filter id="deducia-mesh-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.78"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#deducia-mesh-noise)" />
        </svg>
      </div>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
