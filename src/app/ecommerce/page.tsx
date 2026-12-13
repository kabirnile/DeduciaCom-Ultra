"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Boxes,
  Building2,
  CheckCircle2,
  CreditCard,
  Globe2,
  Layers,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Warehouse,
} from "lucide-react";
import { PageFrame } from "@/components/PageFrame";
import { useAuthModal } from "@/context/AuthModalContext";

const LAUNCH_PROMPT = "Build an enterprise E-Commerce platform";

interface RegionConfig {
  id: string;
  label: string;
  currency: string;
  price: string;
  taxRule: string;
  providers: string[];
  shipping: string;
}

const REGIONS: RegionConfig[] = [
  {
    id: "us",
    label: "North America",
    currency: "USD",
    price: "$249.00",
    taxRule: "US State Nexus Tax",
    providers: ["Stripe", "Apple Pay", "ACH Direct"],
    shipping: "2-Day Express · US-East Hub",
  },
  {
    id: "eu",
    label: "Europe",
    currency: "EUR",
    price: "€229.00",
    taxRule: "EU 19% VAT Included",
    providers: ["Klarna", "SEPA", "Stripe EU"],
    shipping: "Next-Day DHL · Frankfurt Hub",
  },
  {
    id: "in",
    label: "India",
    currency: "INR",
    price: "₹19,999",
    taxRule: "GST 18% Compliant",
    providers: ["UPI Instant", "Razorpay", "Cards"],
    shipping: "Air Express · Mumbai / Delhi Hubs",
  },
  {
    id: "uk",
    label: "United Kingdom",
    currency: "GBP",
    price: "£195.00",
    taxRule: "UK 20% VAT",
    providers: ["Stripe UK", "Bacs", "Apple Pay"],
    shipping: "Royal Mail Tracked 24 · London Hub",
  },
];

const WORKFLOW_STEPS = [
  { step: "01", title: "Cart & Tax Sync", status: "14ms", tone: "text-blue-300" },
  { step: "02", title: "Reserve Stock", status: "Multi-WH", tone: "text-indigo-300" },
  { step: "03", title: "Authorize Payment", status: "Idempotent", tone: "text-purple-300" },
  { step: "04", title: "Commit & Fulfill", status: "Saga Safe", tone: "text-pink-300" },
];

const COMMERCE_MODULES = [
  {
    icon: Boxes,
    title: "Modular Commerce Engine",
    description:
      "Decoupled Product, Cart, Pricing, Order, Customer, and Inventory modules designed for clean horizontal scaling without monolith bottlenecks.",
    tags: ["Product", "Cart", "Pricing"],
  },
  {
    icon: RefreshCw,
    title: "Transactional Workflows",
    description:
      "Orchestrate multi-step checkout, stock reservation, and payment capture with automatic retries and saga compensation on failure.",
    tags: ["Retries", "Rollback", "Idempotent"],
  },
  {
    icon: Globe2,
    title: "Native Multi-Region & Tax",
    description:
      "Configure explicit per-region price lists, regional tax calculations, localized currencies, and payment gateways from one unified schema.",
    tags: ["Multi-Currency", "VAT / GST", "Price Lists"],
  },
  {
    icon: Warehouse,
    title: "Multi-Warehouse OMS",
    description:
      "Manage omnichannel orders across web, mobile, and POS with real-time stock location reservations, split shipments, returns, and swaps.",
    tags: ["Stock Locations", "Returns", "Swaps"],
  },
  {
    icon: Building2,
    title: "Enterprise B2B & RFQ",
    description:
      "Built-in company hierarchies, employee spending limits, cart approval workflows, custom catalogs, and Request-for-Quote negotiations.",
    tags: ["Company Accounts", "Approvals", "Quotes"],
  },
  {
    icon: Layers,
    title: "Headless Next.js Storefront",
    description:
      "Sub-50ms edge product pages, instant region switching, persistent cart hydration, and total freedom over your brand UI.",
    tags: ["React 19", "Edge SSR", "Zero Lock-In"],
  },
];

export default function EcommercePage() {
  const { openLoginModal } = useAuthModal();
  const [selectedRegionId, setSelectedRegionId] = useState("us");
  const [commerceMode, setCommerceMode] = useState<"d2c" | "b2b">("d2c");

  const activeRegion =
    REGIONS.find((r) => r.id === selectedRegionId) || REGIONS[0];

  const handleLaunchClick = () => {
    openLoginModal(LAUNCH_PROMPT);
  };

  return (
    <PageFrame
      badge="Enterprise Solutions · E-Commerce"
      title="Composable Enterprise E-Commerce, Ready to Launch."
      subtitle="Deploy headless storefronts, native multi-region carts, multi-warehouse order orchestration, and B2B procurement workflows in minutes."
      action={
        <button
          type="button"
          onClick={handleLaunchClick}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] px-4 text-[12px] font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.28)] transition hover:brightness-110"
        >
          <span>Launch E-Commerce Store</span>
          <ArrowUpRight className="h-3.5 w-3.5 stroke-[2]" />
        </button>
      }
    >
      {/* Interactive Architecture & Multi-Region Storefront Showcase */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Live Storefront + Multi-Region Simulator */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="relative overflow-hidden rounded-[22px] border border-white/[0.1] bg-[#111115]/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl sm:p-6 lg:col-span-7"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#3B82F6]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 left-8 h-44 w-44 rounded-full bg-[#EC4899]/20 blur-3xl" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#3B82F6]/25 to-[#EC4899]/25 text-white">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">
                  Headless Storefront Context
                </div>
                <div className="text-[11.5px] text-zinc-400">
                  Live Multi-Region &amp; Mode Switcher
                </div>
              </div>
            </div>

            {/* D2C / B2B Mode Toggle */}
            <div className="inline-flex rounded-full border border-white/[0.1] bg-black/50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setCommerceMode("d2c")}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  commerceMode === "d2c"
                    ? "bg-white/[0.14] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                D2C Retail
              </button>
              <button
                type="button"
                onClick={() => setCommerceMode("b2b")}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  commerceMode === "b2b"
                    ? "bg-gradient-to-r from-[#3B82F6]/40 to-[#EC4899]/40 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                B2B Portal
              </button>
            </div>
          </div>

          {/* Region Selector Pills */}
          <div className="relative z-10 mt-4 flex flex-wrap gap-2">
            {REGIONS.map((region) => {
              const active = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedRegionId(region.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-[#EC4899]/45 bg-gradient-to-r from-[#3B82F6]/20 to-[#EC4899]/20 text-white"
                      : "border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                  }`}
                >
                  {region.label} ({region.currency})
                </button>
              );
            })}
          </div>

          {/* Live Product & Checkout Card Preview */}
          <div className="relative z-10 mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-black/45 p-4 sm:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md border border-blue-400/25 bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-200">
                    {commerceMode === "b2b"
                      ? "Volume Tier · 25+ Units"
                      : "Instant Checkout"}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {activeRegion.currency}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-white">
                  {commerceMode === "b2b"
                    ? "Enterprise Hardware Kit (Bulk RFQ)"
                    : "Studio Compute Node"}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {commerceMode === "b2b"
                    ? "Requires manager cart approval above $2,500 corporate limit."
                    : activeRegion.shipping}
                </p>
              </div>

              <div className="mt-5 flex items-end justify-between border-t border-white/[0.07] pt-3">
                <div>
                  <div className="text-[11px] text-zinc-400">
                    {activeRegion.taxRule}
                  </div>
                  <div className="text-xl font-semibold text-white">
                    {activeRegion.price}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLaunchClick}
                  className="rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/[0.15]"
                >
                  {commerceMode === "b2b" ? "Request Quote" : "Add to Cart"}
                </button>
              </div>
            </div>

            {/* Region Payment & Inventory Breakdown */}
            <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-white/[0.08] bg-black/45 p-4 sm:col-span-5">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                  <CreditCard className="h-3.5 w-3.5 text-pink-300" />
                  <span>Active Gateways</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {activeRegion.providers.map((provider) => (
                    <span
                      key={provider}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-200"
                    >
                      {provider}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Stock Allocation</span>
                  <span className="font-mono text-blue-300">In Stock</span>
                </div>
                <div className="mt-1.5 text-xs font-medium text-zinc-200">
                  {activeRegion.shipping}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Transactional Order Workflow Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.06 }}
          className="flex flex-col justify-between rounded-[22px] border border-white/[0.1] bg-[#111115]/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl sm:p-6 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <PackageCheck className="h-4 w-4 text-blue-400" />
                <span>Order Execution Workflow</span>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10.5px] text-zinc-300">
                ACID Saga
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Every checkout executes as a fault-tolerant workflow across modular
              Cart, Inventory, Payment, and Fulfillment services.
            </p>

            <div className="mt-5 space-y-2.5">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/45 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-zinc-500">
                      {item.step}
                    </span>
                    <span className="text-[13px] font-medium text-zinc-100">
                      {item.title}
                    </span>
                  </div>
                  <span
                    className={`rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[10.5px] ${item.tone}`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#3B82F6]/25 bg-gradient-to-r from-[#3B82F6]/10 to-[#EC4899]/10 px-3.5 py-2.5 text-xs text-zinc-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-300" />
            <span>Automatic compensation rollbacks protect inventory &amp; billing</span>
          </div>
        </motion.div>
      </div>

      {/* 6-Card Commerce Architecture Grid */}
      <section aria-label="E-Commerce architecture capabilities" className="mt-8">
        <h2 className="text-lg font-semibold tracking-tight text-white">
          Core Platform Architecture
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {COMMERCE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="flex flex-col justify-between rounded-[22px] border border-white/[0.08] bg-[#111115]/85 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition hover:border-white/20"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-gradient-to-br from-[#3B82F6]/20 to-[#EC4899]/20 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-[15.5px] font-semibold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {mod.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Launch Banner */}
      <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[24px] border border-white/[0.1] bg-gradient-to-r from-[#101628] via-[#13111d] to-[#23101d] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-pink-200">
            <Sparkles className="h-3.5 w-3.5 text-pink-300" />
            <span>Deploy to app.deducia.com</span>
          </div>
          <h2 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
            Start building your E-Commerce storefront today
          </h2>
          <p className="mt-1 max-w-xl text-sm text-zinc-300">
            Provision your storefront, regions, payment modules, and B2B rules
            directly inside your Deducia workspace.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLaunchClick}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-lg transition hover:bg-zinc-200"
        >
          <span>Launch E-Commerce Store</span>
          <ArrowUpRight className="h-4 w-4 stroke-[2.25]" />
        </button>
      </div>
    </PageFrame>
  );
}
