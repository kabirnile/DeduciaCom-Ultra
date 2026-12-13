import React from "react";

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
    <div className="relative min-h-[calc(100vh-16px)] overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#121214]">
      {/* Subtle Top Yellow-to-Green Ambient Header Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden"
      >
        <div
          className="absolute -top-28 left-[12%] h-64 w-[44%] rounded-full opacity-35 blur-[95px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(250, 204, 21, 0.55) 0%, transparent 72%)",
          }}
        />
        <div
          className="absolute -top-24 right-[10%] h-64 w-[46%] rounded-full opacity-35 blur-[95px]"
          style={{
            background:
              "radial-gradient(circle at center, rgba(74, 222, 128, 0.55) 0%, transparent 72%)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#121214] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1220px] px-5 py-10 sm:px-8 md:py-14">
        <header className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#4ADE80]/30 bg-[#4ADE80]/10 px-3 py-1 text-[11.5px] font-medium tracking-wide text-[#86EFAC]">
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
    </div>
  );
}
