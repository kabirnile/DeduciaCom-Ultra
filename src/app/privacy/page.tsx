import React from "react";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

const SECTIONS = [
  {
    title: "1. Direct Authentication & OAuth Data",
    body: `${BRAND_CONFIG.company} authenticates users exclusively via direct Google and GitHub OAuth endpoints. We collect only the minimum profile details (name, primary email, and avatar URL) required to provision your workspace at app.deducia.com.`,
  },
  {
    title: "2. Prompt, Voice & Session State",
    body: "Prompts typed or spoken into Deducia.com are temporarily stored in your browser session (sessionStorage) solely to preserve your request across OAuth sign-in before handing off to your workspace. Browser speech recognition runs locally/via your browser engine without background audio recording.",
  },
  {
    title: "3. Storefront & Workspace Ownership",
    body: "Applications and E-Commerce storefronts generated inside your Deducia workspace belong to you, with clean exports and strict tenant isolation.",
  },
  {
    title: "4. Data Deletion & Portability",
    body: "You may export your workspace artifacts or request immediate account deletion at any time by contacting privacy@deducia.com.",
  },
];

export default function PrivacyPage() {
  return (
    <PageFrame
      badge="Privacy Policy"
      title={`Privacy Policy — ${BRAND_CONFIG.company}`}
      subtitle="Effective December 2026. Clear, minimal data practices across Deducia.com and app.deducia.com."
    >
      <div className="space-y-4">
        {SECTIONS.map((sec) => (
          <section
            key={sec.title}
            className="rounded-2xl border border-white/[0.08] bg-[#111115]/90 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            <h2 className="text-base font-semibold text-white">{sec.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </PageFrame>
  );
}
