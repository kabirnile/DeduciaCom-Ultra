"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Layers, Sparkles } from "lucide-react";
import type { ProductDefinition } from "@/data/products";
import { PageFrame } from "@/components/PageFrame";
import { EcommerceInteractiveShowcase } from "@/components/EcommerceInteractiveShowcase";
import { useAuthModal } from "@/context/AuthModalContext";

export function ProductDetailClient({
  product,
}: {
  product: ProductDefinition;
}) {
  const router = useRouter();
  const { openLoginModal, sessionUser } = useAuthModal();

  const handleLaunch = async () => {
    if (sessionUser) {
      try {
        const res = await fetch("/api/studio/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: `${product.title} Workspace`,
            templateType: product.slug,
            initialPrompt: product.defaultPrompt,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { project?: { id: string } };
          if (data.project?.id) {
            router.push(
              `/studio/${data.project.id}?initialPrompt=${encodeURIComponent(
                product.defaultPrompt
              )}`
            );
            return;
          }
        }
      } catch {
        // Fallback to /studio
      }
      router.push(
        `/studio?initialPrompt=${encodeURIComponent(product.defaultPrompt)}`
      );
      return;
    }
    openLoginModal(product.defaultPrompt, "/studio");
  };

  return (
    <PageFrame
      badge={`${product.category} · ${product.title}`}
      title={product.heroHeadline}
      subtitle={product.heroDescription}
      action={
        <button
          type="button"
          onClick={handleLaunch}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] px-4 text-[12px] font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.28)] transition hover:brightness-110"
        >
          <span>{product.launchButtonLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      }
    >
      <div className="mb-5">
        <Link
          href="/product"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>All Products &amp; Templates</span>
        </Link>
      </div>

      {/* Flagship E-Commerce Interactive Showcase or Standard Product Visual Preview */}
      {product.slug === "ecommerce" && product.gallery ? (
        <EcommerceInteractiveShowcase
          gallery={product.gallery}
          onLaunch={handleLaunch}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0B0F] lg:col-span-7">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={product.previewImage}
                alt={`${product.title} preview`}
                fill
                sizes="(max-width: 1024px) 100vw, 700px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl lg:col-span-5">
            <div>
              <h2 className="font-heading text-[16px] font-semibold text-white">
                Architecture Highlights
              </h2>
              <ul className="mt-4 space-y-3">
                {product.architectureHighlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-zinc-300"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-300"
                      strokeWidth={1.5}
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/[0.07] pt-4">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Enterprise Modules Grid */}
      <section aria-label={`${product.title} modules`} className="mt-8">
        <h2 className="font-heading text-base font-semibold text-white">
          Core Platform Modules
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {product.modules.map((mod, idx) => (
            <motion.div
              key={mod.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
                delay: idx * 0.03,
              }}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition hover:border-white/20"
            >
              <div>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.1] bg-gradient-to-br from-[#3B82F6]/20 to-[#EC4899]/20 text-white">
                  <Layers className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <h3 className="mt-3.5 font-heading text-[14.5px] font-semibold text-white">
                  {mod.name}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                  {mod.summary}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {mod.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/[0.08] bg-black/45 px-2.5 py-0.5 text-[10.5px] text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom Launch CTA Banner */}
      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.1] bg-gradient-to-r from-[#101628] via-[#13111d] to-[#23101d] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] sm:flex-row sm:items-center sm:p-7">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-pink-200">
            <Sparkles className="h-3.5 w-3.5 text-pink-300" strokeWidth={1.5} />
            <span>Deploy inside deducia.com/studio</span>
          </div>
          <h2 className="mt-1.5 font-heading text-lg font-semibold text-white sm:text-xl">
            Start building with Deducia {product.title} today
          </h2>
          <p className="mt-1 max-w-xl text-[12.5px] text-zinc-300">
            Provision your full-stack codebase, data models, and cloud preview
            directly inside your Deducia workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLaunch}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-[12.5px] font-semibold text-black shadow-lg transition hover:bg-zinc-200"
        >
          <span>{product.launchButtonLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    </PageFrame>
  );
}
