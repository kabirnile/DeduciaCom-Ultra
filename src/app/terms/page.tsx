"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

const POLICY_SECTIONS = [
  {
    index: "01",
    title: "Platform Access & Direct OAuth Accounts",
    body: `By accessing ${BRAND_CONFIG.domain} or signing in to ${BRAND_CONFIG.appUrl} via Google, GitHub, or Apple OAuth, you agree to protect your session credentials and use Deducia cloud workspaces strictly for lawful software development and operations.`,
  },
  {
    index: "02",
    title: "Desktop Applications & Microsoft Store Distribution",
    body: "Official desktop builds of Deducia AI, DED Studio, and Agent DED are published by Deducia, Inc. on the Microsoft Store. Local-first execution honors your machine permissions and processes files only when explicitly initiated by you.",
  },
  {
    index: "03",
    title: "Workspace Code & Storefront Ownership",
    body: "All source code, schemas, E-Commerce storefronts, and media artifacts authored inside your Deducia workspace remain 100% yours to export, self-host, and distribute.",
  },
  {
    index: "04",
    title: "Prompt, File Upload & Voice Privacy",
    body: "Attached images, documents, typed text, and browser voice transcriptions entered on Deducia.com are retained only in your client session until OAuth handoff. Browser speech recognition relies on your browser engine without persistent background recording.",
  },
  {
    index: "05",
    title: "Responsible Compute & Acceptable Use",
    body: "Hosted infrastructure, API gateways, and automated build pipelines may not be used for unauthorized probing, abuse, malware distribution, or automated scraping.",
  },
  {
    index: "06",
    title: "Policy Updates & Direct Inquiries",
    body: `Questions, compliance inquiries, or data removal requests for ${BRAND_CONFIG.company} can be sent directly to ${BRAND_CONFIG.contactEmail}.`,
  },
];

export default function TermsPage() {
  return (
    <PageFrame
      badge="Policies"
      title={`Terms & Policies — ${BRAND_CONFIG.company}`}
      subtitle="Effective December 2026. Governing usage across Deducia.com, desktop apps, and hosted developer infrastructure."
      action={
        <Link
          href="/privacy"
          className="inline-flex h-8 items-center rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-[12px] font-medium text-zinc-200 backdrop-blur-xl transition hover:border-white/25 hover:text-white"
        >
          Privacy Policy
        </Link>
      }
    >
      <div className="space-y-4">
        {POLICY_SECTIONS.map((item, idx) => (
          <motion.section
            key={item.index}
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
              <span className="font-mono text-[11px] font-medium text-blue-300">
                {item.index}
              </span>
              <h2 className="font-heading text-[15.5px] font-semibold text-white">
                {item.title}
              </h2>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-400">
              {item.body}
            </p>
          </motion.section>
        ))}
      </div>
    </PageFrame>
  );
}
