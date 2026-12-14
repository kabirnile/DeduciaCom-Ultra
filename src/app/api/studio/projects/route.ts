import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/server-session";
import { createUserProject, listUserProjects } from "@/lib/workspace-store";

export async function GET() {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await listUserProjects(session.id);
  return NextResponse.json({ projects, user: session });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    name?: string;
    templateType?: string;
    initialPrompt?: string;
  } = {};

  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const project = await createUserProject(session.id, {
    name: body.name || "Untitled Project",
    templateType: body.templateType || "web-app",
    initialPrompt: body.initialPrompt,
  });

  return NextResponse.json({ project }, { status: 201 });
}
