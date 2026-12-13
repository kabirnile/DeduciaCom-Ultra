import React from "react";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

const TERMS = [
  {
    title: "1. Platform Access & Accounts",
    body: `By signing in to ${BRAND_CONFIG.domain} or app.deducia.com with Google or GitHub, you agree to safeguard your session credentials and use Deducia cloud sandboxes in compliance with applicable laws.`,
  },
  {
    title: "2. Open-Source Licensing",
    body: "Indexed open-source repositories in the Deducia ecosystem retain their respective permissive or copyleft licenses (Apache-2.0, MIT, AGPL-3.0). Code you author inside your own workspaces remains 100% yours.",
  },
  {
    title: "3. Responsible Compute Usage",
    body: "Automated builds, Agent DED pipelines, and cloud previews must not be used for abuse, unauthorized network scanning, or credential harvesting.",
  },
  {
    title: "4. Contact & Legal Notices",
    body: `Questions regarding these Terms & Policies may be directed to legal@deducia.com (${BRAND_CONFIG.company}).`,
  },
];

export default function TermsPage() {
  return (
    <PageFrame
      badge="Terms & Policies"
      title={`Terms & Open-Source Policies — ${BRAND_CONFIG.company}`}
      subtitle="Last updated December 2026. Governing usage of Deducia.com, Deducia AI, and hosted developer runtimes."
    >
      <div className="space-y-4">
        {TERMS.map((item) => (
          <section
            key={item.title}
            className="rounded-2xl border border-white/[0.08] bg-[#161619] p-6"
          >
            <h2 className="text-base font-semibold text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              {item.body}
            </p>
          </section>
        ))}
      </div>
    </PageFrame>
  );
}
