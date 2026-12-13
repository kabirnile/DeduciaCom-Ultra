import React from "react";
import { INDEXED_PROJECTS } from "@/config/navigation";
import { PageFrame } from "@/components/PageFrame";
import { ProjectGrid } from "@/components/ProjectGrid";
import { LaunchWorkspaceButton } from "@/components/LaunchWorkspaceButton";

export default function TemplatesPage() {
  const templates = INDEXED_PROJECTS.filter(
    (item) =>
      item.categories.includes("Deducia Templates") ||
      item.slug === "deducia-ai"
  );

  return (
    <PageFrame
      badge="Deducia Templates"
      title="Production-Ready Starter Blueprints"
      subtitle="Launch pre-configured full-stack Next.js, Supabase OAuth, Docker Compose, and Kubernetes templates without boilerplate."
      action={
        <LaunchWorkspaceButton
          label="Start from Template"
          prompt="Start a new workspace using Self-Hosted Cloud Templates"
        />
      }
    >
      <ProjectGrid projects={templates} />
    </PageFrame>
  );
}
