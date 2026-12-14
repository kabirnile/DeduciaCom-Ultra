import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/server-session";
import { getUserProjectWithData } from "@/lib/workspace-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return new NextResponse(
      "<!DOCTYPE html><html><body style='background:#000;color:#fff;font-family:sans-serif;padding:24px'>Sign in to view project preview.</body></html>",
      {
        status: 401,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }

  const { projectId } = await context.params;
  const data = await getUserProjectWithData(session.id, projectId);
  if (!data) {
    return new NextResponse(
      "<!DOCTYPE html><html><body style='background:#000;color:#fff;font-family:sans-serif;padding:24px'>Preview not found.</body></html>",
      {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }

  const htmlFile = data.files.find((f) => f.path === "index.html");
  const fallbackHtml = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>${data.project.name}</title></head>
<body style="background:#000;color:#fff;font-family:sans-serif;padding:32px">
  <h1>${data.project.name}</h1>
  <p style="color:#a1a1aa">Workspace ready inside Deducia Studio.</p>
</body>
</html>`;

  return new NextResponse(htmlFile?.content || fallbackHtml, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Frame-Options": "SAMEORIGIN",
    },
  });
}
