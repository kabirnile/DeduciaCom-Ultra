import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Download } from "lucide-react";
import { DEDUCIA_SERVICES, getServiceBySlug } from "@/config/navigation";
import { PageFrame } from "@/components/PageFrame";

export function generateStaticParams() {
  return DEDUCIA_SERVICES.filter(
    (s) => !s.external && s.href.startsWith("/projects/")
  ).map((s) => ({
    slug: s.slug,
  }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  return (
    <PageFrame
      badge={service.category}
      title={service.name}
      subtitle={service.description}
      action={
        service.storeUrl ? (
          <a
            href={service.storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] px-4 text-[12px] font-semibold text-white transition hover:brightness-110"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Get on Microsoft Store</span>
          </a>
        ) : undefined
      }
    >
      <div className="mb-5">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Back to Services</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl md:col-span-7">
          <h2 className="font-heading text-[16px] font-semibold text-white">
            Core Capabilities
          </h2>
          <p className="mt-1.5 text-[13px] text-zinc-400">{service.tagline}</p>

          <ul className="mt-5 space-y-3">
            {service.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[13px] leading-relaxed text-zinc-200"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-300"
                  strokeWidth={1.5}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl md:col-span-5">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Release Details
            </div>
            <dl className="mt-4 space-y-3 text-[12.5px]">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <dt className="text-zinc-400">Publisher</dt>
                <dd className="font-medium text-white">Deducia, Inc.</dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-2.5">
                <dt className="text-zinc-400">Category</dt>
                <dd className="text-zinc-200">{service.category}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-400">Type</dt>
                <dd className="text-blue-200">{service.badge}</dd>
              </div>
            </dl>
          </div>

          {service.storeUrl && (
            <a
              href={service.storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] text-[12.5px] font-medium text-white transition hover:bg-white/[0.12]"
            >
              <span>Open Microsoft Store Listing</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          )}
        </div>
      </div>
    </PageFrame>
  );
}
