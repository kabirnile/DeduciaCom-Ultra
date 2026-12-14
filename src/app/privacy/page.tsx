"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

const PRIVACY_SECTIONS = [
  {
    index: "01",
    title: "Better Auth & Minimal Profile Data",
    body: `${BRAND_CONFIG.company} authenticates accounts exclusively via Google and GitHub OAuth on deducia.com. Only the minimal identity fields (name, email, and avatar) required to provision your workspace at deducia.com/studio are requested.`,
  },
  {
    index: "02",
    title: "Prompt, File & Speech State",
    body: "Prompts and attached image/document references stay within browser session storage strictly to hand off your context across OAuth sign-in.",
  },
  {
    index: "03",
    title: "Zero Background Telemetry on Local Desktop Apps",
    body: "Deducia AI, DED Studio, and Agent DED operate locally on your machine without hidden telemetry harvesting your personal recordings or local codebases.",
  },
  {
    index: "04",
    title: "Data Export & Deletion",
    body: `Email ${BRAND_CONFIG.contactEmail} at any time to request account export or complete deletion.`,
  },
];

export default function PrivacyPage() {
  return (
    <PageFrame
      badge="Privacy Policy"
      title={`Privacy Policy — ${BRAND_CONFIG.company}`}
      subtitle="Effective December 2026. Transparent, minimal data practices across Deducia.com and desktop apps."
      action={
        <Link
          href="/terms"
          className="inline-flex h-8 items-center rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-[12px] font-medium text-zinc-200 backdrop-blur-xl transition hover:border-white/25 hover:text-white"
        >
          Terms &amp; Policies
        </Link>
      }
    >
      <div className="space-y-4">
        {PRIVACY_SECTIONS.map((sec, idx) => (
          <motion.section
            key={sec.index}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 28,
              delay: idx * 0.03,
            }}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] font-medium text-pink-300">
                {sec.index}
              </span>
              <h2 className="font-heading text-[15.5px] font-semibold text-white">
                {sec.title}
              </h2>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-400">
              {sec.body}
            </p>
          </motion.section>
        ))}
      </div>
    </PageFrame>
  );
}
