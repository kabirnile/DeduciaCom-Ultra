import React from "react";
import { notFound, redirect } from "next/navigation";
import { getActiveSession } from "@/lib/server-session";
import {
  getUserProjectWithData,
  listUserProjects,
} from "@/lib/workspace-store";
import { StudioWorkspace } from "@/components/StudioWorkspace";

export const dynamic = "force-dynamic";

export default async function StudioProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ initialPrompt?: string }>;
}) {
  const { projectId } = await params;
  const { initialPrompt } = await searchParams;

  const session = await getActiveSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/studio/${projectId}`)}`);
  }

  const [projectData, allProjects] = await Promise.all([
    getUserProjectWithData(session.id, projectId),
    listUserProjects(session.id),
  ]);

  if (!projectData) {
    notFound();
  }

  return (
    <StudioWorkspace
      user={session}
      project={projectData.project}
      allProjects={allProjects}
      initialFiles={projectData.files}
      initialMessages={projectData.messages}
      initialPrompt={initialPrompt || ""}
    />
  );
}
