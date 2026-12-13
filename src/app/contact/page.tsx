"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, CheckCircle2, Copy, Mail, Send } from "lucide-react";
import { PageFrame } from "@/components/PageFrame";
import { BRAND_CONFIG } from "@/config/navigation";

export default function ContactPage() {
  const [subject, setSubject] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND_CONFIG.contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanSubject = subject.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = message.trim();
    if (!cleanSubject || !cleanEmail || !cleanMessage) return;

    const bodyText = `From: ${cleanEmail}\n\n${cleanMessage}`;
    const mailtoHref = `mailto:${BRAND_CONFIG.contactEmail}?subject=${encodeURIComponent(
      cleanSubject
    )}&body=${encodeURIComponent(bodyText)}`;

    window.location.href = mailtoHref;
    setSubmitted(true);
  };

  return (
    <PageFrame
      badge="Contact"
      title={`Direct Message — ${BRAND_CONFIG.company}`}
      subtitle="Reach our team directly regarding enterprise deployments, desktop applications, or partnerships."
      action={
        <div className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[12px] text-zinc-200 backdrop-blur-xl">
          <Mail className="h-3.5 w-3.5 text-blue-300" strokeWidth={1.5} />
          <span>{BRAND_CONFIG.contactEmail}</span>
          <span className="text-zinc-500">&bull;</span>
          <span className="text-zinc-400">{BRAND_CONFIG.company}</span>
        </div>
      }
    >
      <div className="mx-auto max-w-[680px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:p-8"
        >
          {submitted ? (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-blue-400/35 bg-gradient-to-br from-[#3B82F6]/20 to-[#EC4899]/20 text-blue-300">
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <h2 className="mt-4 font-heading text-lg font-semibold text-white">
                Email Draft Ready for {BRAND_CONFIG.contactEmail}
              </h2>
              <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-zinc-400">
                Your mail client was opened with subject &ldquo;{subject}&rdquo;.
                If your device has no default mail handler, copy the direct
                address below.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.06] px-3.5 text-[12px] font-medium text-white transition hover:bg-white/[0.12]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-blue-300" strokeWidth={1.75} />
                      <span>Copied {BRAND_CONFIG.contactEmail}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Copy {BRAND_CONFIG.contactEmail}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex h-8 items-center rounded-lg border border-white/[0.08] px-3.5 text-[12px] text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  Edit message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Title / Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enterprise workspace inquiry"
                  className="h-9 w-full rounded-xl border border-white/[0.1] bg-[#000000]/75 px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#3B82F6]/60 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="h-9 w-full rounded-xl border border-white/[0.1] bg-[#000000]/75 px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#3B82F6]/60 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-[12px] font-medium text-zinc-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message for Deducia, Inc..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#000000]/75 p-3 text-[13px] leading-relaxed text-white placeholder:text-zinc-500 focus:border-[#EC4899]/60 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] px-4 text-[12.5px] font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.25)] transition hover:brightness-110"
                >
                  <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Send Email to {BRAND_CONFIG.contactEmail}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3 text-[12px] text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-blue-300" strokeWidth={1.75} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </PageFrame>
  );
}
