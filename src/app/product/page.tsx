"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import {
  PRODUCT_DIRECTORY_FILTERS,
  PRODUCTS_REGISTRY,
  type ProductDirectoryFilter,
} from "@/data/products";
import { PageFrame } from "@/components/PageFrame";

export default function ProductDirectoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<ProductDirectoryFilter>("All");

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS_REGISTRY.filter((item) => {
      const matchesFilter =
        activeFilter === "All" ||
        item.category === activeFilter ||
        item.group === activeFilter;

      const matchesSearch =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  return (
    <PageFrame
      badge="Product"
      title="Deducia Products & Templates Directory"
      subtitle="Explore production-ready software suites, enterprise commerce infrastructure, and modular templates ready to deploy into your workspace."
    >
      {/* Top Control Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3 backdrop-blur-xl lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {/* Compact Pill Search Input */}
          <label className="relative flex w-full items-center sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products & templates..."
              aria-label="Search products and templates"
              className="h-8 w-full rounded-full border border-white/[0.09] bg-[#000000]/75 pl-8 pr-3 text-[12px] text-white placeholder:text-zinc-500 transition focus:border-white/25 focus:outline-none"
            />
          </label>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1">
            {PRODUCT_DIRECTORY_FILTERS.map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`h-8 rounded-full px-3 text-[12px] font-medium transition ${
                    active
                      ? "border border-white/[0.16] bg-white/[0.1] text-white"
                      : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSearchQuery("");
            setActiveFilter("All");
          }}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 self-start px-1 text-[12px] font-medium text-zinc-300 transition hover:text-white lg:self-auto"
        >
          <span className="text-zinc-500">
            {visibleProducts.length}{" "}
            {visibleProducts.length === 1 ? "item" : "items"}
          </span>
          <span>&bull;</span>
          <span>Browse all</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>

      {/* 3-Column Responsive Directory Grid */}
      {visibleProducts.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((product, index) => (
            <motion.div
              key={product.slug}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
                delay: index * 0.03,
              }}
            >
              <Link
                href={`/product/${product.slug}`}
                className="group block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0B0F] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-300 group-hover:border-white/25 group-hover:shadow-[0_14px_36px_rgba(0,0,0,0.65)]">
                  <Image
                    src={product.previewImage}
                    alt={`${product.title} preview`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex h-6 items-center rounded-full border border-white/15 bg-black/70 px-2.5 text-[10.5px] font-medium text-zinc-200 backdrop-blur-md">
                    {product.category}
                  </span>
                </div>

                <div className="mt-3 px-0.5">
                  <h2 className="font-heading text-[15px] font-semibold tracking-tight text-white transition group-hover:text-blue-200">
                    {product.title}
                  </h2>
                  <p className="mt-0.5 truncate text-[12.5px] text-zinc-400">
                    {product.subtitle}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.02] px-4 py-12 text-center">
          <p className="text-[13px] font-medium text-zinc-300">
            No products or templates matched &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("All");
            }}
            className="mt-3 h-8 rounded-full border border-white/[0.12] bg-white/[0.06] px-4 text-[12px] font-medium text-white transition hover:bg-white/[0.12]"
          >
            Reset filters
          </button>
        </div>
      )}
    </PageFrame>
  );
}
