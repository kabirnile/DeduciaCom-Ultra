import React from "react";
import { INDEXED_PROJECTS } from "@/config/navigation";
import { PageFrame } from "@/components/PageFrame";
import { ProjectGrid } from "@/components/ProjectGrid";
import { LaunchWorkspaceButton } from "@/components/LaunchWorkspaceButton";

export default function ProductsPage() {
  const products = INDEXED_PROJECTS.filter((item) =>
    item.categories.includes("Deducia Products")
  );

  return (
    <PageFrame
      badge="Deducia Products"
      title="Core Deducia Software Suite"
      subtitle="Modular intelligence, autonomous coding runtimes, and visual engineering studios designed to take software from idea to self-hosted production."
      action={<LaunchWorkspaceButton label="Launch Workspace" />}
    >
      <ProjectGrid projects={products} />
    </PageFrame>
  );
}
