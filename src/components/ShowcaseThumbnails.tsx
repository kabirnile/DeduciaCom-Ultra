import React from "react";
import { ThumbnailVariant } from "@/config/navigation";

export function ShowcaseThumbnail({ variant }: { variant: ThumbnailVariant }) {
  switch (variant) {
    case "deducia-ai":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#161710] via-[#1c2314] to-[#0f1713] p-4">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#FACC15]/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 left-8 h-36 w-36 rounded-full bg-[#4ADE80]/25 blur-2xl" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FACC15]" />
              <span className="h-2 w-2 rounded-full bg-[#4ADE80]" />
              <span className="ml-1 text-[10px] font-medium tracking-wide text-zinc-400">
                deducia-ai / workspace
              </span>
            </div>
            <span className="rounded-full border border-[#4ADE80]/30 bg-[#4ADE80]/10 px-2 py-0.5 text-[9px] font-medium text-[#86EFAC]">
              LIVE SYNTHESIS
            </span>
          </div>
          <div className="my-auto rounded-xl border border-white/10 bg-[#121315]/90 p-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
              <span className="text-[11px] font-medium text-zinc-200">
                Prompt &rarr; Full-Stack Schema
              </span>
              <span className="text-[10px] text-[#FACC15]">98ms</span>
            </div>
            <div className="mt-2.5 space-y-1.5 font-mono text-[9.5px] text-zinc-400">
              <div className="flex items-center gap-2">
                <span className="text-[#4ADE80]">+</span>
                <span>src/app/api/auth/route.ts</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#4ADE80]">+</span>
                <span>src/components/DashboardShell.tsx</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#FACC15]">~</span>
                <span>supabase/migrations/001_init.sql</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-[#FACC15] to-[#4ADE80]" />
            </div>
            <span className="text-[9.5px] font-medium text-zinc-400">Ready</span>
          </div>
        </div>
      );

    case "agent-ded":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#121417] via-[#131b17] to-[#111913] p-4">
          <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-48 -translate-x-1/2 rounded-full bg-[#4ADE80]/20 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[9.5px] text-zinc-300">
              agent-ded --autonomous
            </span>
            <span className="flex items-center gap-1 text-[9.5px] text-[#4ADE80]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" />
              3 tasks running
            </span>
          </div>
          <div className="my-auto grid grid-cols-3 gap-2">
            {[
              { label: "Plan", status: "Done", tone: "text-[#86EFAC] border-[#4ADE80]/30" },
              { label: "Patch", status: "Active", tone: "text-[#FEF08A] border-[#FACC15]/35" },
              { label: "Verify", status: "Queued", tone: "text-zinc-400 border-white/10" },
            ].map((node) => (
              <div
                key={node.label}
                className={`rounded-lg border bg-[#18191d]/90 p-2.5 text-center ${node.tone}`}
              >
                <div className="text-[10.5px] font-semibold text-white">{node.label}</div>
                <div className="mt-1 text-[9px]">{node.status}</div>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-black/40 px-2.5 py-1.5 font-mono text-[9.5px] text-zinc-300">
            <span className="text-[#4ADE80]">&gt;</span> tests passed (42/42) &bull; ready to merge
          </div>
        </div>
      );

    case "ded-studio":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1b1a12] via-[#171d14] to-[#111513] p-4">
          <div className="pointer-events-none absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-[#FACC15]/25 blur-2xl" />
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span className="font-semibold text-white">DED Studio Canvas</span>
            <span>1440 &times; 900</span>
          </div>
          <div className="my-auto grid grid-cols-12 gap-2">
            <div className="col-span-4 space-y-1.5 rounded-lg border border-white/10 bg-[#141517]/90 p-2">
              <div className="h-2 w-12 rounded bg-white/20" />
              <div className="h-2 w-16 rounded bg-[#FACC15]/40" />
              <div className="h-2 w-10 rounded bg-white/15" />
              <div className="h-2 w-14 rounded bg-[#4ADE80]/40" />
            </div>
            <div className="col-span-8 flex flex-col justify-between rounded-lg border border-white/10 bg-gradient-to-br from-[#EAB308]/25 via-[#84CC16]/20 to-[#4ADE80]/30 p-2.5">
              <div className="mx-auto mt-1 h-2.5 w-24 rounded-full bg-white/80" />
              <div className="mx-auto my-2 h-7 w-32 rounded-lg border border-white/15 bg-[#151517]/90" />
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-4 rounded bg-black/45" />
                <div className="h-4 rounded bg-black/45" />
                <div className="h-4 rounded bg-black/45" />
              </div>
            </div>
          </div>
          <div className="flex justify-between text-[9.5px] text-zinc-400">
            <span>AST Sync: Active</span>
            <span className="text-[#86EFAC]">React 19 + Tailwind</span>
          </div>
        </div>
      );

    case "treemy":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#121916] via-[#15181b] to-[#111316] p-4">
          <div className="pointer-events-none absolute -left-8 bottom-0 h-32 w-32 rounded-full bg-[#4ADE80]/25 blur-2xl" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-md bg-[#4ADE80]/20 text-[10px] font-bold text-[#86EFAC]">
                T
              </div>
              <span className="text-[11px] font-semibold text-white">Treemy Feed</span>
            </div>
            <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[9px] text-zinc-300">
              ActivityPub
            </span>
          </div>
          <div className="my-auto space-y-2">
            {[
              { user: "@kabir.deducia", msg: "Shipped open federation bridge v3.1" },
              { user: "@oss.builders", msg: "Zero-tracker community nodes online" },
            ].map((post) => (
              <div
                key={post.user}
                className="rounded-lg border border-white/[0.08] bg-[#191b1e]/90 px-2.5 py-2"
              >
                <div className="text-[9.5px] font-medium text-[#86EFAC]">{post.user}</div>
                <div className="mt-0.5 truncate text-[10px] text-zinc-300">{post.msg}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[9px] text-zinc-500">
            <span>100% Open Social Graph</span>
            <span className="text-zinc-300">AGPL-3.0</span>
          </div>
        </div>
      );

    case "jobx":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#171612] via-[#16181c] to-[#111316] p-4">
          <div className="pointer-events-none absolute right-2 top-2 h-28 w-28 rounded-full bg-[#EAB308]/20 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white">JobX Open Network</span>
            <span className="rounded-full border border-[#FACC15]/30 bg-[#FACC15]/10 px-2 py-0.5 text-[9px] text-[#FEF08A]">
              Verified OSS
            </span>
          </div>
          <div className="my-auto space-y-2">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#1B1C20]/95 p-2.5">
              <div>
                <div className="text-[10.5px] font-semibold text-white">
                  Staff Systems Engineer
                </div>
                <div className="text-[9px] text-zinc-400">Remote &bull; Rust / TypeScript</div>
              </div>
              <span className="rounded-md bg-[#4ADE80]/15 px-2 py-1 text-[9.5px] font-semibold text-[#86EFAC]">
                99% Match
              </span>
            </div>
            <div className="flex gap-1.5">
              {["GitHub Proof", "Open Pay", "Direct"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="text-[9px] text-zinc-400">pgvector Semantic Talent Graph</div>
        </div>
      );

    case "cloud-templates":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#111614] via-[#151c17] to-[#121417] p-4">
          <div className="pointer-events-none absolute -bottom-8 left-1/2 h-32 w-48 -translate-x-1/2 rounded-full bg-[#22C55E]/25 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white">Self-Hosted Stack</span>
            <span className="font-mono text-[9.5px] text-[#86EFAC]">docker compose up</span>
          </div>
          <div className="my-auto grid grid-cols-2 gap-2">
            {[
              { name: "Next.js App", port: ":3000" },
              { name: "Supabase Auth", port: ":54321" },
              { name: "Postgres + Vector", port: ":5432" },
              { name: "Caddy Edge TLS", port: ":443" },
            ].map((svc) => (
              <div
                key={svc.name}
                className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#181B19]/90 px-2.5 py-2"
              >
                <span className="truncate text-[9.5px] font-medium text-zinc-200">{svc.name}</span>
                <span className="font-mono text-[8.5px] text-[#4ADE80]">{svc.port}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[9px] text-zinc-400">
            <span>Zero Vendor Lock-In</span>
            <span className="text-[#FEF08A]">One-Click VPC</span>
          </div>
        </div>
      );

    case "deducia-gateway":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#141518] via-[#181914] to-[#111714] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white">Deducia Gateway</span>
            <span className="rounded-full bg-[#4ADE80]/15 px-2 py-0.5 text-[9px] text-[#86EFAC]">
              4ms overhead
            </span>
          </div>
          <div className="my-auto flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#18191C] p-3">
            <div className="rounded-md border border-[#FACC15]/30 bg-[#FACC15]/10 px-2 py-1 text-[9.5px] text-[#FEF08A]">
              Client SDK
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-[#FACC15] to-[#4ADE80]" />
            <div className="rounded-md border border-[#4ADE80]/35 bg-[#4ADE80]/15 px-2 py-1 text-[9.5px] font-semibold text-[#86EFAC]">
              Router
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-[#4ADE80] to-white/40" />
            <div className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-[9.5px] text-zinc-200">
              Models
            </div>
          </div>
          <div className="text-[9px] text-zinc-400">OpenAI, Anthropic, Gemini &amp; vLLM</div>
        </div>
      );

    case "deducia-os":
    case "zero-lockin":
    default:
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#171812] via-[#131914] to-[#101412] p-4">
          <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-[#4ADE80]/20 blur-2xl" />
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white">Deducia OS Runtime</span>
            <span className="font-mono text-[9px] text-[#86EFAC]">Nix + Linux</span>
          </div>
          <div className="my-auto space-y-2 rounded-xl border border-white/10 bg-[#161816]/90 p-3">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-zinc-300">Source Ownership</span>
              <span className="font-semibold text-[#4ADE80]">100% Portable</span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-zinc-300">Cloud Sync</span>
              <span className="font-semibold text-[#FACC15]">app.deducia.com</span>
            </div>
          </div>
          <div className="text-[9px] text-zinc-400">Reproducible local &amp; cloud workspaces</div>
        </div>
      );
  }
}
