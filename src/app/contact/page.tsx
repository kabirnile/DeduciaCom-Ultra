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
      subtitle="Reach out for enterprise E-Commerce architecture, workspace onboarding, or platform partnerships."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            {
              icon: Mail,
              label: "Direct Email",
              value: "hello@deducia.com",
              hint: "Product inquiries, team onboarding & enterprise support",
            },
            {
              icon: Globe,
              label: "Cloud Workspace",
              value: "app.deducia.com",
              hint: "Managed workspaces with Google & GitHub OAuth",
            },
            {
              icon: MessageSquare,
              label: "Engineering",
              value: "github.com/kabirnile",
              hint: "Deducia E-Commerce, runtime architecture & releases",
            },
          ].map((channel) => {
            const Icon = channel.icon;
            return (
              <div
                key={channel.label}
                className="rounded-2xl border border-white/[0.08] bg-[#111115]/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#3B82F6]/20 to-[#EC4899]/20 text-blue-300">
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
          <div className="rounded-2xl border border-white/[0.08] bg-[#111115]/90 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:p-8">
            {submitted ? (
              <div className="flex flex-col items-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#3B82F6]/35 bg-gradient-to-br from-[#3B82F6]/20 to-[#EC4899]/20 text-blue-300">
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
                    className="h-11 w-full rounded-xl border border-white/10 bg-black/50 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#3B82F6]/60 focus:outline-none"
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
                    className="h-11 w-full rounded-xl border border-white/10 bg-black/50 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#3B82F6]/60 focus:outline-none"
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
                    placeholder="Tell us about your workspace, E-Commerce store, or enterprise deployment..."
                    className="w-full rounded-xl border border-white/10 bg-black/50 p-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EC4899]/60 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] text-sm font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.28)] transition hover:brightness-110"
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
