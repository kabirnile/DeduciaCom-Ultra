"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Download,
  Search,
  Sparkles,
} from "lucide-react";
import {
  DEDUCIA_SERVICES,
  SERVICE_CATEGORIES,
  type ServiceCategory,
} from "@/config/navigation";
import { PageFrame } from "@/components/PageFrame";
import { useAuthModal } from "@/context/AuthModalContext";

export default function ServicesPage() {
  const router = useRouter();
  const { openLoginModal, sessionUser } = useAuthModal();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>("All");

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEDUCIA_SERVICES.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <PageFrame
      badge="Services"
      title="Deducia Products, Apps & Platforms"
      subtitle="Browse every desktop application, autonomous coding agent, cloud network, and enterprise commerce platform built by Deducia, Inc."
      action={
        <button
          type="button"
          onClick={() => {
            if (sessionUser) {
              router.push("/studio");
            } else {
              openLoginModal(undefined, "/studio");
            }
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-3.5 text-[12px] font-medium text-white backdrop-blur-xl transition hover:border-white/30 hover:bg-white/[0.12]"
        >
          <Sparkles className="h-3.5 w-3.5 text-pink-300" strokeWidth={1.5} />
          <span>Open Workspace</span>
        </button>
      }
    >
      {/* Instant Search & Slim Category Filter Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3 backdrop-blur-xl sm:flex-row sm:items-center">
        <label className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3 h-[14px] w-[14px] text-zinc-400"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Deducia products, apps, and platforms..."
            aria-label="Search Deducia products, apps, and platforms"
            className="h-8 w-full rounded-xl border border-white/[0.08] bg-[#000000]/70 pl-8 pr-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          {SERVICE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`h-8 rounded-xl px-3 text-[12px] font-medium transition ${
                  active
                    ? "border border-white/[0.16] bg-white/[0.1] text-white"
                    : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compiled Product Cards Grid */}
      {filteredServices.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service, index) => (
            <motion.article
              key={service.slug}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
                delay: index * 0.03,
              }}
              className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.05]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-6 items-center rounded-full border border-white/[0.1] bg-[#000000]/60 px-2.5 text-[11px] font-medium text-zinc-300">
                    {service.badge}
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    {service.category}
                  </span>
                </div>

                {service.external ? (
                  <a
                    href={service.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3.5 block"
                  >
                    <h2 className="flex items-center justify-between font-heading text-[16px] font-semibold text-white transition group-hover:text-blue-200">
                      <span>{service.name}</span>
                      <ArrowUpRight
                        className="h-4 w-4 text-zinc-500 transition group-hover:text-blue-300"
                        strokeWidth={1.5}
                      />
                    </h2>
                    <p className="mt-1 text-[12.5px] font-medium text-zinc-300">
                      {service.tagline}
                    </p>
                  </a>
                ) : (
                  <Link href={service.href} className="mt-3.5 block">
                    <h2 className="flex items-center justify-between font-heading text-[16px] font-semibold text-white transition group-hover:text-blue-200">
                      <span>{service.name}</span>
                      <ArrowUpRight
                        className="h-4 w-4 text-zinc-500 transition group-hover:text-blue-300"
                        strokeWidth={1.5}
                      />
                    </h2>
                    <p className="mt-1 text-[12.5px] font-medium text-zinc-300">
                      {service.tagline}
                    </p>
                  </Link>
                )}

                <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-400">
                  {service.description}
                </p>
              </div>

              {/* Card Action Bar */}
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3.5">
                {service.external ? (
                  <a
                    href={service.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.06] px-3 text-[12px] font-medium text-white transition hover:bg-white/[0.12]"
                  >
                    <span>{service.secondaryLabel || "Launch"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </a>
                ) : (
                  <Link
                    href={service.href}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.06] px-3 text-[12px] font-medium text-white transition hover:bg-white/[0.12]"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                )}

                {service.storeUrl && (
                  <a
                    href={service.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-blue-400/25 bg-blue-500/10 px-3 text-[12px] font-medium text-blue-200 transition hover:border-blue-400/45 hover:bg-blue-500/20"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{service.storeLabel || "Microsoft Store"}</span>
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.02] px-4 py-12 text-center">
          <p className="text-[13px] font-medium text-zinc-300">
            No Deducia services matched &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="mt-3 h-8 rounded-full border border-white/[0.12] bg-white/[0.06] px-4 text-[12px] font-medium text-white transition hover:bg-white/[0.12]"
          >
            Reset search
          </button>
        </div>
      )}
    </PageFrame>
  );
}
