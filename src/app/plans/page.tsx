"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  GraduationCap,
  Loader2,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { PageFrame } from "@/components/PageFrame";
import {
  BUSINESS_CREDIT_TIERS,
  formatInr,
  PLAN_FAQS,
  PRO_CREDIT_TIERS,
  resolvePlanPricing,
  type BillingCycle,
  type PaidPlanId,
} from "@/data/plans";
import { useAuthModal } from "@/context/AuthModalContext";

interface RazorpayOrderResponse {
  mode: "razorpay" | "simulator";
  keyId: string;
  orderId: string;
  amountPaise: number;
  amountInr: number;
  currency: string;
  planId: PaidPlanId;
  credits: number;
  billingCycle: BillingCycle;
  error?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function PlansContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    sessionUser,
    sessionLoading,
    openLoginModal,
    setPendingCheckout,
    getPendingCheckout,
    refreshSession,
  } = useAuthModal();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [proCredits, setProCredits] = useState<number>(100);
  const [businessCredits, setBusinessCredits] = useState<number>(500);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const [checkoutBusy, setCheckoutBusy] = useState<PaidPlanId | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [simulatorOrder, setSimulatorOrder] =
    useState<RazorpayOrderResponse | null>(null);
  const [simulatorLoading, setSimulatorLoading] = useState(false);

  const proPricing = resolvePlanPricing("pro", proCredits, billingCycle)!;
  const businessPricing = resolvePlanPricing(
    "business",
    businessCredits,
    billingCycle
  )!;

  const initiateCheckout = useCallback(
    async (
      planId: PaidPlanId,
      cycle: BillingCycle,
      credits: number
    ) => {
      setCheckoutError(null);
      setCheckoutBusy(planId);

      try {
        const res = await fetch("/api/payments/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId,
            billingCycle: cycle,
            credits,
          }),
        });

        const data = (await res.json()) as RazorpayOrderResponse;
        if (!res.ok) {
          if (res.status === 401) {
            setPendingCheckout({ planId, billingCycle: cycle, credits });
            openLoginModal(undefined, "/plans?checkout=resume");
            setCheckoutBusy(null);
            return;
          }
          setCheckoutError(data.error || "Unable to create Razorpay order.");
          setCheckoutBusy(null);
          return;
        }

        if (data.mode === "simulator") {
          setSimulatorOrder(data);
          setCheckoutBusy(null);
          return;
        }

        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setCheckoutError("Failed to load Razorpay Checkout script.");
          setCheckoutBusy(null);
          return;
        }

        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amountPaise,
          currency: data.currency,
          name: "Deducia, Inc.",
          description: `Deducia ${
            planId === "pro" ? "Pro" : "Business"
          } (${credits} credits)`,
          order_id: data.orderId,
          theme: { color: "#3B82F6" },
          handler: async (response: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode: "razorpay",
                planId: data.planId,
                credits: data.credits,
                billingCycle: data.billingCycle,
                ...response,
              }),
            });

            if (verifyRes.ok) {
              setPendingCheckout(null);
              await refreshSession();
              router.push("/studio");
            } else {
              const errData = (await verifyRes.json().catch(() => ({}))) as {
                error?: string;
              };
              setCheckoutError(
                errData.error || "Payment verification failed."
              );
            }
          },
          modal: {
            ondismiss: () => setCheckoutBusy(null),
          },
        });

        rzp.open();
        setCheckoutBusy(null);
      } catch {
        setCheckoutError("Network error while initializing Razorpay checkout.");
        setCheckoutBusy(null);
      }
    },
    [openLoginModal, refreshSession, router, setPendingCheckout]
  );

  // Resume pending upgrade automatically after user signs in
  useEffect(() => {
    if (sessionLoading || !sessionUser) return;
    const shouldResume = searchParams.get("checkout") === "resume";
    const pending = getPendingCheckout();
    if (shouldResume && pending) {
      setPendingCheckout(null);
      setBillingCycle(pending.billingCycle);
      if (pending.planId === "pro") {
        setProCredits(pending.credits);
      } else {
        setBusinessCredits(pending.credits);
      }
      void initiateCheckout(
        pending.planId,
        pending.billingCycle,
        pending.credits
      );
    }
  }, [
    getPendingCheckout,
    initiateCheckout,
    searchParams,
    sessionLoading,
    sessionUser,
    setPendingCheckout,
  ]);

  const handleUpgradeClick = (planId: PaidPlanId) => {
    const credits = planId === "pro" ? proCredits : businessCredits;
    if (!sessionUser) {
      setPendingCheckout({ planId, billingCycle, credits });
      openLoginModal(undefined, "/plans?checkout=resume");
      return;
    }
    void initiateCheckout(planId, billingCycle, credits);
  };

  const handleSimulatorDecision = async (result: "success" | "failure") => {
    if (!simulatorOrder) return;
    setSimulatorLoading(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "simulator",
          simulateResult: result,
          razorpay_order_id: simulatorOrder.orderId,
          planId: simulatorOrder.planId,
          credits: simulatorOrder.credits,
          billingCycle: simulatorOrder.billingCycle,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        redirectTo?: string;
      };

      if (!res.ok) {
        setCheckoutError(data.error || "Simulated payment declined.");
        setSimulatorOrder(null);
        setSimulatorLoading(false);
        return;
      }

      setSimulatorOrder(null);
      setPendingCheckout(null);
      await refreshSession();
      router.push(data.redirectTo || "/studio");
    } catch {
      setCheckoutError("Failed to verify simulated payment.");
      setSimulatorLoading(false);
    }
  };

  return (
    <PageFrame
      badge="Plans & Pricing"
      title="Start for free. Upgrade to get the capacity that exactly matches your team's needs."
      subtitle="Transparent Indian Rupee (₹) pricing powered by Razorpay. All accounts begin with 25 starter credits and 1 GB cloud storage."
    >
      {/* Billing Cycle Toggle */}
      <div className="flex flex-col items-center justify-center">
        <div className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#0B0B0F] p-1">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`h-8 rounded-full px-4 text-[12px] font-medium transition ${
              billingCycle === "monthly"
                ? "bg-white/[0.12] text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("yearly")}
            className={`inline-flex h-8 items-center gap-2 rounded-full px-4 text-[12px] font-medium transition ${
              billingCycle === "yearly"
                ? "bg-white/[0.12] text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span>Yearly</span>
            <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10.5px] font-semibold text-blue-300">
              2 months free
            </span>
          </button>
        </div>

        {checkoutError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-pink-400/30 bg-pink-500/10 px-4 py-2 text-[12px] text-pink-200">
            <span>{checkoutError}</span>
            <button
              type="button"
              onClick={() => setCheckoutError(null)}
              className="text-pink-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 3-Column Pricing Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Card 1: Pro */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="flex flex-col justify-between rounded-2xl border border-white/[0.12] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl"
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-white">
                Pro
              </h2>
              <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-2.5 py-0.5 text-[10.5px] font-medium text-blue-200">
                Most Popular
              </span>
            </div>
            <p className="mt-1.5 text-[12.5px] text-zinc-400">
              For individual builders shipping full-stack apps with custom domains.
            </p>

            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-heading text-3xl font-semibold text-white">
                {formatInr(proPricing.monthlyDisplayInr)}
              </span>
              <span className="text-[12px] text-zinc-400">
                / month {billingCycle === "yearly" ? "billed yearly" : ""}
              </span>
            </div>

            {/* Credit Tier Dropdown */}
            <div className="mt-4">
              <label className="relative block">
                <select
                  aria-label="Pro monthly credits tier"
                  value={proCredits}
                  onChange={(e) => setProCredits(Number(e.target.value))}
                  className="h-9 w-full appearance-none rounded-xl border border-white/[0.12] bg-[#0B0B0F] px-3 pr-8 text-[12px] font-medium text-white focus:border-white/25 focus:outline-none"
                >
                  {PRO_CREDIT_TIERS.map((tier) => (
                    <option key={tier.credits} value={tier.credits}>
                      {tier.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-zinc-400"
                  strokeWidth={1.5}
                />
              </label>
            </div>

            <button
              type="button"
              disabled={checkoutBusy !== null}
              onClick={() => handleUpgradeClick("pro")}
              className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-white text-[12.5px] font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-60"
            >
              {checkoutBusy === "pro" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>Upgrade</span>
              )}
            </button>

            <div className="mt-4 flex items-center gap-2 text-[11.5px] text-zinc-400">
              <span>Unlimited users</span>
              <span>&bull;</span>
              <span>Free grants eligible</span>
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <div className="text-[11.5px] font-medium text-zinc-300">
                Everything in Free, plus
              </div>
              <ul className="mt-3 space-y-2.5">
                {[
                  `${proCredits} Pro credits`,
                  "5 daily credits",
                  "Credit rollovers",
                  "On-demand credit top-ups",
                  "Unlimited deducia.site domains",
                  "Custom domains",
                  "5 GB cloud storage",
                  "Remove the Deducia badge",
                  "Priority GitHub sync",
                  "Email support",
                ].map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-[12px] text-zinc-300"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-300"
                      strokeWidth={2}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Business */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.04 }}
          className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
        >
          <div>
            <h2 className="font-heading text-lg font-semibold text-white">
              Business
            </h2>
            <p className="mt-1.5 text-[12.5px] text-zinc-400">
              For fast-moving startups and engineering teams collaborating at scale.
            </p>

            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-heading text-3xl font-semibold text-white">
                {formatInr(businessPricing.monthlyDisplayInr)}
              </span>
              <span className="text-[12px] text-zinc-400">
                / month {billingCycle === "yearly" ? "billed yearly" : ""}
              </span>
            </div>

            <div className="mt-4">
              <label className="relative block">
                <select
                  aria-label="Business monthly credits tier"
                  value={businessCredits}
                  onChange={(e) => setBusinessCredits(Number(e.target.value))}
                  className="h-9 w-full appearance-none rounded-xl border border-white/[0.12] bg-[#0B0B0F] px-3 pr-8 text-[12px] font-medium text-white focus:border-white/25 focus:outline-none"
                >
                  {BUSINESS_CREDIT_TIERS.map((tier) => (
                    <option key={tier.credits} value={tier.credits}>
                      {tier.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-zinc-400"
                  strokeWidth={1.5}
                />
              </label>
            </div>

            <button
              type="button"
              disabled={checkoutBusy !== null}
              onClick={() => handleUpgradeClick("business")}
              className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.08] text-[12.5px] font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.14] disabled:opacity-60"
            >
              {checkoutBusy === "business" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>Upgrade</span>
              )}
            </button>

            <div className="mt-4 flex items-center gap-2 text-[11.5px] text-zinc-400">
              <span>{businessCredits.toLocaleString("en-IN")} monthly credits</span>
              <span>&bull;</span>
              <span>Team seats included</span>
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <div className="text-[11.5px] font-medium text-zinc-300">
                Everything in Pro, plus
              </div>
              <ul className="mt-3 space-y-2.5">
                {[
                  "Team workspace",
                  "Role-based access",
                  "Studio publish",
                  "SSO & audit visibility",
                  "25 GB cloud storage",
                  "Design templates",
                  "Priority support",
                ].map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-[12px] text-zinc-300"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pink-300"
                      strokeWidth={2}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Card 3: Enterprise */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.08 }}
          className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
        >
          <div>
            <h2 className="font-heading text-lg font-semibold text-white">
              Enterprise
            </h2>
            <p className="mt-1.5 text-[12.5px] text-zinc-400">
              For organizations needing dedicated AI workers, SCIM, and private VPCs.
            </p>

            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-heading text-2xl font-semibold text-white">
                Platform fee
              </span>
            </div>
            <div className="mt-1 text-[12px] text-zinc-400">
              Custom INR billing &bull; Volume based pricing
            </div>

            <Link
              href="/contact"
              className="mt-8 flex h-9 w-full items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.08] text-[12.5px] font-semibold text-white transition hover:border-white/25 hover:bg-white/[0.14]"
            >
              Book a demo
            </Link>

            <div className="mt-4 flex items-center gap-2 text-[11.5px] text-zinc-400">
              <span>Volume based pricing</span>
              <span>&bull;</span>
              <span>Unlimited users</span>
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <div className="text-[11.5px] font-medium text-zinc-300">
                Everything in Business, plus
              </div>
              <ul className="mt-3 space-y-2.5">
                {[
                  "Dedicated Antigravity worker nodes",
                  "Directory sync (SCIM)",
                  "Audit logs",
                  "Custom SLA",
                  "Private Docker / VPC deployment",
                ].map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2 text-[12px] text-zinc-300"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-300"
                      strokeWidth={2}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom 3 Compact Program Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            icon: GraduationCap,
            title: "Deducia for Students",
            desc: "Verified college builders get bonus monthly Studio credits for projects and hackathons.",
            href: "/contact",
          },
          {
            icon: Rocket,
            title: "Deducia for Startups",
            desc: "Early-stage teams receive INR fee waivers and priority Google Antigravity worker capacity.",
            href: "/contact",
          },
          {
            icon: Building2,
            title: "Deducia for Campus",
            desc: "Equip entire university cohorts with managed full-stack workspaces on deducia.com.",
            href: "/contact",
          },
        ].map((prog) => {
          const Icon = prog.icon;
          return (
            <Link
              key={prog.title}
              href={prog.href}
              className="group flex items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.05]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-blue-300">
                <Icon className="h-4 w-4" strokeWidth={1.5} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-[13.5px] font-semibold text-white">
                    {prog.title}
                  </h3>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                </div>
                <p className="mt-1 text-[12px] leading-relaxed text-zinc-400">
                  {prog.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Two-Column Frequently Asked Questions */}
      <section
        aria-label="Frequently asked questions"
        className="mt-14 grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-12 lg:grid-cols-12"
      >
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-20">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-white">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-400">
              Everything you need to know about INR billing, Razorpay test mode,
              Studio credits, and code ownership.
            </p>
          </div>
        </div>

        <div className="divide-y divide-white/[0.08] lg:col-span-8">
          {PLAN_FAQS.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={faq.q} className="py-4 first:pt-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-heading text-[14px] font-medium text-white">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                      isOpen ? "rotate-180 text-white" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-2.5 text-[12.5px] leading-relaxed text-zinc-400">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Razorpay Test Mode Simulator Modal (when demo keys are active) */}
      <AnimatePresence>
        {simulatorOrder && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Razorpay Test Simulator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => !simulatorLoading && setSimulatorOrder(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[420px] rounded-[22px] border border-white/[0.14] bg-[#0B0B0E]/95 p-6 shadow-2xl backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-medium text-blue-200">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Razorpay INR Test Mode</span>
                </span>
                <button
                  type="button"
                  disabled={simulatorLoading}
                  onClick={() => setSimulatorOrder(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <h3 className="mt-4 font-heading text-lg font-semibold text-white">
                Complete {simulatorOrder.planId === "pro" ? "Pro" : "Business"} Upgrade
              </h3>
              <p className="mt-1 text-[12px] text-zinc-400">
                Demo Razorpay keys are active. Simulate a test payment result to
                verify signature handling and credit allocation.
              </p>

              <div className="mt-4 space-y-2 rounded-xl border border-white/[0.08] bg-black/50 p-3.5 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Order ID</span>
                  <span className="font-mono text-zinc-200">
                    {simulatorOrder.orderId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Credits</span>
                  <span className="font-medium text-blue-300">
                    +{simulatorOrder.credits} credits
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/[0.06] pt-2">
                  <span className="text-zinc-400">Amount (INR)</span>
                  <span className="font-semibold text-white">
                    {formatInr(simulatorOrder.amountInr)}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={simulatorLoading}
                  onClick={() => handleSimulatorDecision("success")}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#EC4899] text-[12px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                >
                  {simulatorLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Simulate Success</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={simulatorLoading}
                  onClick={() => handleSimulatorDecision("failure")}
                  className="flex h-10 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-[12px] font-medium text-zinc-200 transition hover:bg-white/[0.1] disabled:opacity-60"
                >
                  Simulate Failure
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageFrame>
  );
}

export default function PlansPage() {
  return (
    <Suspense fallback={<div className="min-h-full bg-[#000000]" />}>
      <PlansContent />
    </Suspense>
  );
}
