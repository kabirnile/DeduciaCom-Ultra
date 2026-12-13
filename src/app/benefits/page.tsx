import React from "react";
import Link from "next/link";
import { Cpu, LockKeyhole, Server, ShieldCheck, Terminal, Zap } from "lucide-react";
import { PageFrame } from "@/components/PageFrame";
import { LaunchWorkspaceButton } from "@/components/LaunchWorkspaceButton";

const BENEFITS = [
  {
    icon: LockKeyhole,
    title: "Zero Vendor Lock-In",
    description:
      "Every generated app, agent pipeline, and configuration exports cleanly as standard Git repositories and containers you fully control.",
  },
  {
    icon: Server,
    title: "Self-Host Anywhere",
    description:
      "Deploy identically to app.deducia.com, your own bare-metal Linux servers, Docker Compose stacks, or enterprise Kubernetes clusters.",
  },
  {
    icon: ShieldCheck,
    title: "Open-Source Auditable",
    description:
      "Inspect every dependency, prompt pipeline, and OAuth callback handler. Permissive Apache-2.0, MIT, and AGPL licenses across the stack.",
  },
  {
    icon: Zap,
    title: "Instant Full-Stack Synthesis",
    description:
      "Move from a single natural-language prompt to typed Next.js routes, Supabase auth gates, and production-hardened UI components.",
  },
  {
    icon: Cpu,
    title: "Autonomous Agent DED Runtime",
    description:
      "Delegate repetitive scaffolding, build verification, and refactoring to deterministic sandboxed engineering agents.",
  },
  {
    icon: Terminal,
    title: "Unified Model Gateway",
    description:
      "Route workloads transparently across cloud frontier models or local open-weight inference servers with zero code rewrites.",
  },
];

export default function BenefitsPage() {
  return (
    <PageFrame
      badge="Benefits"
      title="Why Builders Choose Deducia"
      subtitle="Open infrastructure meets high-velocity AI engineering—built so teams own their runtime, data, and source code forever."
      action={<LaunchWorkspaceButton label="Get Started Free" />}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div
              key={benefit.title}
              className="rounded-2xl border border-white/[0.08] bg-[#161619] p-6 transition hover:border-[#4ADE80]/30"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#FACC15]/15 to-[#4ADE80]/20 text-[#86EFAC]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-white">
                {benefit.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {benefit.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-[#1A1B14] via-[#151A16] to-[#131915] p-6">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Ready to inspect the source?
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            Browse all indexed open-source Deducia projects and cloud blueprints.
          </p>
        </div>
        <Link
          href="/open-source"
          className="rounded-full border border-white/15 bg-white/[0.07] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/15"
        >
          View Open-Source Index
        </Link>
      </div>
    </PageFrame>
  );
}
