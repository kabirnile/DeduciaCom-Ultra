"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  CreditCard,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";
import type { ProductGalleryAsset } from "@/data/products";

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

export function EcommerceInteractiveShowcase({
  gallery,
  onLaunch,
}: {
  gallery: ProductGalleryAsset[];
  onLaunch: () => void;
}) {
  const [selectedAssetId, setSelectedAssetId] = useState(
    gallery[0]?.id || "admin-catalog"
  );
  const [selectedRegionId, setSelectedRegionId] = useState("us");
  const [commerceMode, setCommerceMode] = useState<"d2c" | "b2b">("d2c");

  const activeAsset =
    gallery.find((item) => item.id === selectedAssetId) || gallery[0];
  const activeRegion =
    REGIONS.find((r) => r.id === selectedRegionId) || REGIONS[0];

  return (
    <div className="space-y-7">
      {/* Interactive Tabbed Official Product Visual Showcase */}
      {gallery.length > 0 && activeAsset && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <span className="inline-flex h-6 items-center rounded-full border border-blue-400/25 bg-blue-500/10 px-2.5 text-[11px] font-medium text-blue-200">
                {activeAsset.badge}
              </span>
              <h2 className="mt-2 font-heading text-lg font-semibold text-white">
                {activeAsset.title}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-zinc-400">
                {activeAsset.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {gallery.map((asset) => {
                const active = asset.id === activeAsset.id;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setSelectedAssetId(asset.id)}
                    className={`h-8 rounded-full px-3 text-[11.5px] font-medium transition ${
                      active
                        ? "border border-white/20 bg-gradient-to-r from-[#3B82F6]/25 to-[#EC4899]/25 text-white"
                        : "border border-white/[0.08] bg-black/40 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                    }`}
                  >
                    {asset.badge}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Visual Frame */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0A0A0D]">
            <div className="flex h-8 items-center justify-between border-b border-white/[0.06] bg-white/[0.02] px-3.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <span className="font-mono text-[10.5px] text-zinc-500">
                deducia.com/product/ecommerce &mdash; {activeAsset.badge}
              </span>
            </div>
            <div className="relative aspect-[16/10] w-full bg-[#EAEAEA]">
              <Image
                src={activeAsset.image}
                alt={activeAsset.title}
                fill
                sizes="(max-width: 1024px) 100vw, 1080px"
                className="object-cover object-top"
              />
            </div>
          </div>

          {/* Thumbnail Strip */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {gallery.map((asset) => {
              const active = asset.id === activeAsset.id;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setSelectedAssetId(asset.id)}
                  className={`group overflow-hidden rounded-xl border text-left transition ${
                    active
                      ? "border-[#EC4899]/60 bg-white/[0.08]"
                      : "border-white/[0.08] bg-black/40 opacity-75 hover:border-white/20 hover:opacity-100"
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={asset.image}
                      alt={asset.badge}
                      fill
                      sizes="180px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="truncate px-2 py-1.5 text-[10.5px] font-medium text-zinc-200">
                    {asset.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Multi-Region Storefront Context & Order Execution Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:p-6 lg:col-span-7">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#3B82F6]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 left-8 h-40 w-40 rounded-full bg-[#EC4899]/20 blur-3xl" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#3B82F6]/25 to-[#EC4899]/25 text-white">
                <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Headless Storefront Context
                </div>
                <div className="text-[11px] text-zinc-400">
                  Live Multi-Region &amp; Mode Switcher
                </div>
              </div>
            </div>

            <div className="inline-flex rounded-full border border-white/[0.1] bg-black/50 p-1 text-[11.5px]">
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

          <div className="relative z-10 mt-4 flex flex-wrap gap-2">
            {REGIONS.map((region) => {
              const active = region.id === activeRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedRegionId(region.id)}
                  className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition ${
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
                <h3 className="mt-3 font-heading text-[15px] font-semibold text-white">
                  {commerceMode === "b2b"
                    ? "Enterprise Hardware Kit (Bulk RFQ)"
                    : "Studio Compute Node"}
                </h3>
                <p className="mt-1 text-[12px] text-zinc-400">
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
                  <div className="text-lg font-semibold text-white">
                    {activeRegion.price}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLaunch}
                  className="h-8 rounded-xl border border-white/15 bg-white/[0.08] px-3 text-[11.5px] font-medium text-white transition hover:bg-white/[0.15]"
                >
                  {commerceMode === "b2b" ? "Request Quote" : "Add to Cart"}
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-white/[0.08] bg-black/45 p-4 sm:col-span-5">
              <div>
                <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-300">
                  <CreditCard className="h-3.5 w-3.5 text-pink-300" strokeWidth={1.5} />
                  <span>Active Gateways</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {activeRegion.providers.map((provider) => (
                    <span
                      key={provider}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-200"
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
                <div className="mt-1 text-[11.5px] font-medium text-zinc-200">
                  {activeRegion.shipping}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                <PackageCheck className="h-4 w-4 text-blue-400" strokeWidth={1.5} />
                <span>Order Execution Workflow</span>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10.5px] text-zinc-300">
                ACID Saga
              </span>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-400">
              Every checkout executes as a fault-tolerant workflow across modular
              Cart, Inventory, Payment, and Fulfillment services.
            </p>

            <div className="mt-4 space-y-2">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/45 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] text-zinc-500">
                      {item.step}
                    </span>
                    <span className="text-[12.5px] font-medium text-zinc-100">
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

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#3B82F6]/25 bg-gradient-to-r from-[#3B82F6]/10 to-[#EC4899]/10 px-3 py-2 text-[11.5px] text-zinc-200">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-blue-300" strokeWidth={1.5} />
            <span>Automatic compensation rollbacks protect inventory &amp; billing</span>
          </div>
        </div>
      </div>
    </div>
  );
}
