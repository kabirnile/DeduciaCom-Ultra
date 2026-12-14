import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/server-session";
import {
  getUserGithubAccessToken,
  getUserProjectWithData,
  updateProjectGithubRepoUrl,
} from "@/lib/workspace-store";

export async function POST(
  request: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await context.params;
  const projectData = await getUserProjectWithData(session.id, projectId);
  if (!projectData) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const githubToken = await getUserGithubAccessToken(session.id);
  if (!githubToken) {
    return NextResponse.json(
      {
        error:
          "Sign in with GitHub OAuth (repo scope) to push directly to your GitHub repositories.",
        needsGithubAuth: true,
      },
      { status: 400 }
    );
  }

  let body: { repoName?: string } = {};
  try {
    body = (await request.json()) as { repoName?: string };
  } catch {
    body = {};
  }

  const cleanRepoName =
    (body.repoName || projectData.project.slug)
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "deducia-app";

  try {
    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
      },
    });
    if (!userRes.ok) {
      return NextResponse.json(
        { error: "GitHub token expired or invalid. Re-authenticate via GitHub." },
        { status: 401 }
      );
    }
    const ghUser = (await userRes.json()) as { login: string };

    // Create repo if it doesn't already exist
    const createRes = await fetch("https://api.github.com/user/repos", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: cleanRepoName,
        private: false,
        description: `Built with Deducia Studio — ${projectData.project.name}`,
        auto_init: true,
      }),
    });

    if (!createRes.ok && createRes.status !== 422) {
      return NextResponse.json(
        { error: "Unable to create GitHub repository." },
        { status: 500 }
      );
    }

    for (const file of projectData.files) {
      const apiPath = `https://api.github.com/repos/${ghUser.login}/${cleanRepoName}/contents/${encodeURIComponent(
        file.path
      ).replace(/%2F/g, "/")}`;

      let existingSha: string | undefined;
      const checkRes = await fetch(apiPath, {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
        },
      });
      if (checkRes.ok) {
        const existingJson = (await checkRes.json()) as { sha?: string };
        existingSha = existingJson.sha;
      }

      await fetch(apiPath, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${githubToken}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `chore: sync ${file.path} from Deducia Studio`,
          content: Buffer.from(file.content, "utf8").toString("base64"),
          ...(existingSha ? { sha: existingSha } : {}),
        }),
      });
    }

    const repoUrl = `https://github.com/${ghUser.login}/${cleanRepoName}`;
    await updateProjectGithubRepoUrl(session.id, projectId, repoUrl);

    return NextResponse.json({ ok: true, repoUrl });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to push files to GitHub.",
      },
      { status: 500 }
    );
  }
}
