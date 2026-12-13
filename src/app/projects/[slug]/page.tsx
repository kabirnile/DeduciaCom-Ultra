import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { getProjectBySlug, INDEXED_PROJECTS } from "@/config/navigation";
import { PageFrame } from "@/components/PageFrame";
import { ShowcaseThumbnail } from "@/components/ShowcaseThumbnails";
import { LaunchWorkspaceButton } from "@/components/LaunchWorkspaceButton";

export function generateStaticParams() {
  return INDEXED_PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <PageFrame
      badge={project.category}
      title={project.showcaseTitle || project.name}
      subtitle={project.longDescription}
      action={
        <LaunchWorkspaceButton
          label={`Build with ${project.name}`}
          prompt={`Launch a workspace powered by ${project.name}`}
        />
      }
    >
      <div className="mb-6">
        <Link
          href="/open-source"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Open-Source Index</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Interactive Preview Card */}
        <div className="lg:col-span-7">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#161619] shadow-2xl">
            <ShowcaseThumbnail variant={project.thumbnail} />
          </div>

          <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#161619] p-6">
            <h2 className="text-base font-semibold text-white">
              Key Capabilities
            </h2>
            <ul className="mt-4 space-y-3">
              {project.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Metadata Panel */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#161619] p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Project Metadata
            </h2>

            <dl className="mt-4 space-y-3.5 text-sm">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <dt className="text-zinc-400">Identifier</dt>
                <dd className="font-mono text-zinc-200">{project.slug}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <dt className="text-zinc-400">Release</dt>
                <dd className="font-mono text-[#86EFAC]">{project.version}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <dt className="text-zinc-400">License</dt>
                <dd className="font-medium text-white">{project.license}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-400">Categories</dt>
                <dd className="text-right text-zinc-200">
                  {project.categories.join(", ")}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <div className="text-xs font-medium text-zinc-400">Core Stack</div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-[#1E1E23] px-3 py-1 text-xs text-zinc-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-2">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <span>View on GitHub</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
