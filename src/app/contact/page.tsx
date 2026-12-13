"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe, Mail, MessageSquare } from "lucide-react";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <PageFrame
      badge="Contact"
      title={`Connect with ${BRAND_CONFIG.company}`}
      subtitle="Reach out for enterprise self-hosting support, open-source partnerships, or security disclosures."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            {
              icon: Mail,
              label: "Direct Email",
              value: "hello@deducia.com",
              hint: "Product inquiries, team onboarding & partnerships",
            },
            {
              icon: Globe,
              label: "Cloud Workspace",
              value: "app.deducia.com",
              hint: "Managed workspaces with Google & GitHub OAuth",
            },
            {
              icon: MessageSquare,
              label: "Open-Source Maintainers",
              value: "github.com/kabirnile",
              hint: "Issues, RFCs, and self-hosted Cloud Templates",
            },
          ].map((channel) => {
            const Icon = channel.icon;
            return (
              <div
                key={channel.label}
                className="rounded-2xl border border-white/[0.08] bg-[#161619] p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#1F2024] text-[#86EFAC]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-zinc-400">
                      {channel.label}
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {channel.value}
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-zinc-400">{channel.hint}</p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-white/[0.08] bg-[#161619] p-6 sm:p-8">
            {submitted ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#4ADE80]/30 bg-[#4ADE80]/15 text-[#4ADE80]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-semibold text-white">
                  Message recorded
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-zinc-400">
                  Thanks, {name}. Our team will reply to {email} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setMessage("");
                  }}
                  className="mt-5 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#1E1E22] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#4ADE80]/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Work Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#1E1E22] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#4ADE80]/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    How can Deducia help?
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your workspace, deployment, or open-source project..."
                    className="w-full rounded-xl border border-white/10 bg-[#1E1E22] p-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#4ADE80]/50 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-gradient-to-r from-[#FACC15] via-[#86EFAC] to-[#4ADE80] text-sm font-semibold text-[#0A110B] transition hover:brightness-105"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
