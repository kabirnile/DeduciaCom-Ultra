import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/server-session";
import {
  getUserProjectWithData,
  saveUserProjectFiles,
} from "@/lib/workspace-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await context.params;
  const data = await getUserProjectWithData(session.id, projectId);
  if (!data) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ ...data, user: session });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await context.params;
  const data = await getUserProjectWithData(session.id, projectId);
  if (!data) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  let body: { path?: string; content?: string };
  try {
    body = (await request.json()) as { path?: string; content?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const path = body.path?.trim();
  if (!path || typeof body.content !== "string") {
    return NextResponse.json(
      { error: "File path and content are required." },
      { status: 400 }
    );
  }

  await saveUserProjectFiles(session.id, projectId, [
    { path, content: body.content },
  ]);

  const refreshed = await getUserProjectWithData(session.id, projectId);
  return NextResponse.json({ ok: true, files: refreshed?.files || [] });
}
