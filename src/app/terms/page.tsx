import React from "react";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

const TERMS = [
  {
    title: "1. Platform Access & Direct OAuth Accounts",
    body: `By signing in to ${BRAND_CONFIG.domain} or app.deducia.com with Google or GitHub, you agree to safeguard your session credentials and operate Deducia workspaces in compliance with applicable laws.`,
  },
  {
    title: "2. Workspace & Storefront Ownership",
    body: "Source code, schemas, and E-Commerce storefront configurations you create inside your workspace remain yours to export, host, and scale.",
  },
  {
    title: "3. Responsible Compute Usage",
    body: "Automated builds, AI generation requests, and cloud storefronts must not be used for abuse, unauthorized network scanning, or credential harvesting.",
  },
  {
    title: "4. Contact & Legal Notices",
    body: `Questions regarding these Policies may be directed to legal@deducia.com (${BRAND_CONFIG.company}).`,
  },
];

export default function TermsPage() {
  return (
    <PageFrame
      badge="Policies"
      title={`Terms & Policies — ${BRAND_CONFIG.company}`}
      subtitle="Last updated December 2026. Governing usage of Deducia.com, Deducia E-Commerce, and hosted workspaces."
    >
      <div className="space-y-4">
        {TERMS.map((item) => (
          <section
            key={item.title}
            className="rounded-2xl border border-white/[0.08] bg-[#111115]/90 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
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
