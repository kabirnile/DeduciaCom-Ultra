import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProjectItem } from "@/config/navigation";
import { ShowcaseThumbnail } from "@/components/ShowcaseThumbnails";

export function ProjectGrid({ projects }: { projects: ProjectItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <Link
          key={project.slug}
          href={project.href}
          className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#161619] transition hover:border-white/20 hover:bg-[#19191D]"
        >
          <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/[0.07]">
            <div className="h-full w-full transition duration-300 group-hover:scale-[1.03]">
              <ShowcaseThumbnail variant={project.thumbnail} />
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                  {project.license}
                </span>
                <span className="font-mono text-[11px] text-zinc-500">
                  {project.version}
                </span>
              </div>
              <h2 className="mt-3 flex items-center justify-between text-base font-semibold text-white group-hover:text-[#86EFAC]">
                <span>{project.showcaseTitle || project.name}</span>
                <ArrowUpRight className="h-4 w-4 text-zinc-500 transition group-hover:text-[#86EFAC]" />
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-400">
                {project.shortDescription}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.slice(0, 3).map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/[0.07] bg-[#1D1D22] px-2.5 py-0.5 text-[11px] text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
