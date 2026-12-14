import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/server-session";
import { createUserProject, listUserProjects } from "@/lib/workspace-store";

export const dynamic = "force-dynamic";

export default async function StudioEntryPage({
  searchParams,
}: {
  searchParams: Promise<{ initialPrompt?: string }>;
}) {
  const params = await searchParams;
  const initialPrompt = params.initialPrompt?.trim() || "";
  const session = await getActiveSession();

  if (!session) {
    const nextUrl = initialPrompt
      ? `/studio?initialPrompt=${encodeURIComponent(initialPrompt)}`
      : "/studio";
    redirect(`/login?next=${encodeURIComponent(nextUrl)}`);
  }

  if (initialPrompt) {
    const derivedName =
      initialPrompt.split(/\s+/).slice(0, 5).join(" ").slice(0, 48) ||
      "Deducia Project";
    const created = await createUserProject(session.id, {
      name: derivedName,
      initialPrompt,
    });
    redirect(
      `/studio/${created.id}?initialPrompt=${encodeURIComponent(initialPrompt)}`
    );
  }

  const existing = await listUserProjects(session.id);
  if (existing.length > 0) {
    redirect(`/studio/${existing[0].id}`);
  }

  const starter = await createUserProject(session.id, {
    name: "My First Deducia App",
  });
  redirect(`/studio/${starter.id}`);
}
