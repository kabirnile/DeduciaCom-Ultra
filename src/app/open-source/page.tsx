import React from "react";
import { INDEXED_PROJECTS } from "@/config/navigation";
import { PageFrame } from "@/components/PageFrame";
import { ProjectGrid } from "@/components/ProjectGrid";
import { LaunchWorkspaceButton } from "@/components/LaunchWorkspaceButton";

export default function OpenSourcePage() {
  return (
    <PageFrame
      badge="Open-Source Index"
      title="Every Open-Source Project in the Deducia Ecosystem"
      subtitle="Explore auditable repositories, decentralized community platforms, developer tools, and self-hostable infrastructure built and indexed by Deducia."
      action={<LaunchWorkspaceButton label="Deploy an App" />}
    >
      <ProjectGrid projects={INDEXED_PROJECTS} />
    </PageFrame>
  );
}
