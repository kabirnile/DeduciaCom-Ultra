import React from "react";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

const SECTIONS = [
  {
    title: "1. Authentication & OAuth Data",
    body: `${BRAND_CONFIG.company} authenticates users exclusively via Google and GitHub OAuth through Supabase Auth. We collect only the minimum profile metadata (name, primary email, and avatar URL) required to provision your workspace at app.deducia.com.`,
  },
  {
    title: "2. Prompt & Workspace State",
    body: "Prompts submitted from Deducia.com are temporarily stored in your browser session (sessionStorage) solely to preserve your request across OAuth authentication before handing off to your workspace.",
  },
  {
    title: "3. Self-Hosted Zero-Telemetry Guarantee",
    body: "When you deploy Deducia open-source modules (such as Agent DED, Treemy, JobX, or Self-Hosted Cloud Templates) on your own infrastructure, zero telemetry or user code is transmitted back to Deducia servers.",
  },
  {
    title: "4. Data Deletion & Portability",
    body: "You may export your repositories or request immediate account deletion at any time by emailing privacy@deducia.com.",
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
            className="rounded-2xl border border-white/[0.08] bg-[#161619] p-6"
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
