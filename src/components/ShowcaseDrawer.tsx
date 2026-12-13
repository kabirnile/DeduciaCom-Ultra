"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import {
  INDEXED_PROJECTS,
  SHOWCASE_FILTERS,
  ShowcaseCategory,
} from "@/config/navigation";
import { ShowcaseThumbnail } from "@/components/ShowcaseThumbnails";

export function ShowcaseDrawer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<ShowcaseCategory | null>(null);

  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return INDEXED_PROJECTS.filter((item) => {
      const matchesCategory = activeFilter
        ? item.categories.includes(activeFilter)
        : query.length > 0
          ? true
          : item.featuredShowcase;

      const matchesQuery =
        query.length === 0 ||
        (item.showcaseTitle || item.name).toLowerCase().includes(query) ||
        item.shortDescription.toLowerCase().includes(query) ||
        item.stack.some((s) => s.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  }, [activeFilter, searchQuery]);

  const toggleFilter = (category: ShowcaseCategory) => {
    setActiveFilter((prev) => (prev === category ? null : category));
  };

  return (
    <section
      id="showcase"
      aria-label="Deducia ecosystem showcase"
      className="mx-auto w-full max-w-[1320px] px-3 pb-6 sm:px-6 md:px-10 md:pb-10"
    >
      <div className="rounded-[24px] border border-white/[0.1] bg-[#141416] p-4 shadow-[0_-18px_60px_rgba(0,0,0,0.42)] sm:p-6">
        {/* Drawer Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Compact Pill Search Input */}
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search Deducia projects and templates"
                className="h-8 w-36 rounded-full border border-white/[0.08] bg-[#1D1D20] pl-8 pr-3 text-[13px] text-white placeholder:text-zinc-400 transition focus:w-48 focus:border-white/20 focus:outline-none sm:w-40"
              />
            </label>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {SHOWCASE_FILTERS.map((category) => {
                const isActive = activeFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleFilter(category)}
                    className={`h-8 rounded-full px-3.5 text-[13px] font-medium transition ${
                      isActive
                        ? "border border-white/15 bg-[#242428] text-white shadow-sm"
                        : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <Link
            href="/open-source"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-300 transition hover:text-white"
          >
            <span>Browse all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* 3-Column Responsive Card Grid */}
        {visibleItems.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <Link
                key={item.slug}
                href={item.href}
                className="group block rounded-2xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80]/60"
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#1A1A1D] transition duration-300 group-hover:border-white/20 group-hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                  <div className="h-full w-full transition duration-300 group-hover:scale-[1.02]">
                    <ShowcaseThumbnail variant={item.thumbnail} />
                  </div>
                </div>
                <div className="mt-3 px-0.5">
                  <h3 className="text-[15px] font-semibold tracking-tight text-white transition group-hover:text-[#86EFAC]">
                    {item.showcaseTitle || item.name}
                  </h3>
                  <p className="mt-0.5 truncate text-[13px] text-zinc-400">
                    {item.shortDescription}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#18181B]/60 px-4 py-12 text-center">
            <p className="text-sm font-medium text-zinc-300">
              No projects matched &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFilter(null);
              }}
              className="mt-3 rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-white/10"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
