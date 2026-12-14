import crypto from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { canConnectDatabase, getDb } from "@/db";
import {
  account,
  chatMessages,
  projectFiles,
  projects,
  subscriptions,
  usageLedger,
  user as userTable,
} from "@/db/schema";
import { getMemoryUserStore } from "@/lib/server-session";

export interface StoredProject {
  id: string;
  userId: string;
  name: string;
  slug: string;
  templateType: string;
  githubRepoUrl: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredProjectFile {
  id: string;
  projectId: string;
  userId: string;
  path: string;
  content: string;
  updatedAt: string;
}

export interface StoredChatMessage {
  id: string;
  projectId: string;
  userId: string;
  role: string;
  content: string;
  toolCallsJson: string | null;
  tokensUsed: number;
  createdAt: string;
}

export interface StoredSubscription {
  id: string;
  userId: string;
  plan: string;
  billingCycle: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  amountInr: number;
  status: string;
  createdAt: string;
}

interface MemoryWorkspaceState {
  projects: StoredProject[];
  files: StoredProjectFile[];
  messages: StoredChatMessage[];
  subscriptions: StoredSubscription[];
}

const g = globalThis as unknown as {
  __deduciaWorkspaceMem?: MemoryWorkspaceState;
};

function getMem(): MemoryWorkspaceState {
  if (!g.__deduciaWorkspaceMem) {
    g.__deduciaWorkspaceMem = {
      projects: [],
      files: [],
      messages: [],
      subscriptions: [],
    };
  }
  return g.__deduciaWorkspaceMem;
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
  return `${base || "project"}-${crypto.randomBytes(2).toString("hex")}`;
}

export function buildStarterFiles(
  projectName: string,
  initialPrompt?: string
): { path: string; content: string }[] {
  const safeName = projectName
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safeSubtitle = (
    initialPrompt?.trim() ||
    "Minimalist dark glass workspace built inside Deducia Studio."
  )
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background: #000000;
      color: #ffffff;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 32px;
      background-image: radial-gradient(circle at 15% 15%, rgba(59, 130, 246, 0.24), transparent 44%),
                        radial-gradient(circle at 85% 85%, rgba(236, 72, 153, 0.24), transparent 46%);
    }
    .frame {
      max-width: 920px;
      margin: 0 auto;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(11, 11, 14, 0.85);
      padding: 32px;
      backdrop-filter: blur(20px);
    }
    .pill {
      display: inline-flex;
      align-items: center;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.05);
      padding: 4px 12px;
      font-size: 11.5px;
      color: #93c5fd;
    }
    h1 { margin-top: 16px; font-size: 28px; letter-spacing: -0.02em; }
    p { margin-top: 10px; font-size: 13.5px; line-height: 1.6; color: #a1a1aa; }
  </style>
</head>
<body>
  <main class="frame">
    <span class="pill">Deducia Studio Workspace</span>
    <h1>${safeName}</h1>
    <p>${safeSubtitle}</p>
  </main>
</body>
</html>
`;

  const appPageTsx = `import React from "react";

export default function Page() {
  return (
    <main className="min-h-screen bg-black p-8 text-white">
      <div className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-[#0b0b0e] p-8">
        <h1 className="text-2xl font-semibold">${projectName.replace(/"/g, "'")}</h1>
        <p className="mt-2 text-sm text-zinc-400">
          ${(initialPrompt || "Built inside Deducia Studio.").replace(/"/g, "'")}
        </p>
      </div>
    </main>
  );
}
`;

  const packageJson = `{
  "name": "${slugify(projectName)}",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^15.3.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  }
}
`;

  return [
    { path: "index.html", content: indexHtml },
    { path: "src/app/page.tsx", content: appPageTsx },
    { path: "package.json", content: packageJson },
  ];
}

export async function listUserProjects(
  userId: string
): Promise<StoredProject[]> {
  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(projects)
        .where(eq(projects.userId, userId))
        .orderBy(desc(projects.updatedAt));
      return rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      }));
    }
  }

  return getMem()
    .projects.filter((p) => p.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createUserProject(
  userId: string,
  input: { name: string; templateType?: string; initialPrompt?: string }
): Promise<StoredProject> {
  const id = `proj_${crypto.randomBytes(6).toString("hex")}`;
  const cleanName = input.name.trim().slice(0, 80) || "Untitled Project";
  const slug = slugify(cleanName);
  const templateType = input.templateType || "web-app";
  const starterFiles = buildStarterFiles(cleanName, input.initialPrompt);

  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const now = new Date();
      await db.insert(projects).values({
        id,
        userId,
        name: cleanName,
        slug,
        templateType,
        status: "ready",
        createdAt: now,
        updatedAt: now,
      });

      if (starterFiles.length > 0) {
        await db.insert(projectFiles).values(
          starterFiles.map((f) => ({
            id: `file_${crypto.randomBytes(6).toString("hex")}`,
            projectId: id,
            userId,
            path: f.path,
            content: f.content,
            updatedAt: now,
          }))
        );
      }

      return {
        id,
        userId,
        name: cleanName,
        slug,
        templateType,
        githubRepoUrl: null,
        status: "ready",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };
    }
  }

  const nowIso = new Date().toISOString();
  const project: StoredProject = {
    id,
    userId,
    name: cleanName,
    slug,
    templateType,
    githubRepoUrl: null,
    status: "ready",
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  const mem = getMem();
  mem.projects.push(project);
  starterFiles.forEach((f) => {
    mem.files.push({
      id: `file_${crypto.randomBytes(6).toString("hex")}`,
      projectId: id,
      userId,
      path: f.path,
      content: f.content,
      updatedAt: nowIso,
    });
  });

  return project;
}

export async function getUserProjectWithData(
  userId: string,
  projectId: string
): Promise<{
  project: StoredProject;
  files: StoredProjectFile[];
  messages: StoredChatMessage[];
} | null> {
  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const projRows = await db
        .select()
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
        .limit(1);

      const proj = projRows[0];
      if (!proj) return null;

      const fileRows = await db
        .select()
        .from(projectFiles)
        .where(
          and(
            eq(projectFiles.projectId, projectId),
            eq(projectFiles.userId, userId)
          )
        );

      const msgRows = await db
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.projectId, projectId),
            eq(chatMessages.userId, userId)
          )
        )
        .orderBy(chatMessages.createdAt);

      return {
        project: {
          ...proj,
          createdAt: proj.createdAt.toISOString(),
          updatedAt: proj.updatedAt.toISOString(),
        },
        files: fileRows.map((f) => ({
          ...f,
          updatedAt: f.updatedAt.toISOString(),
        })),
        messages: msgRows.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        })),
      };
    }
  }

  const mem = getMem();
  const project = mem.projects.find(
    (p) => p.id === projectId && p.userId === userId
  );
  if (!project) return null;

  return {
    project,
    files: mem.files.filter(
      (f) => f.projectId === projectId && f.userId === userId
    ),
    messages: mem.messages.filter(
      (m) => m.projectId === projectId && m.userId === userId
    ),
  };
}

export async function saveUserProjectFiles(
  userId: string,
  projectId: string,
  files: { path: string; content: string }[]
): Promise<void> {
  if (files.length === 0) return;

  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const owned = await db
        .select()
        .from(projects)
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
        .limit(1);
      if (!owned[0]) return;

      const now = new Date();
      for (const f of files) {
        const existing = await db
          .select()
          .from(projectFiles)
          .where(
            and(
              eq(projectFiles.projectId, projectId),
              eq(projectFiles.userId, userId),
              eq(projectFiles.path, f.path)
            )
          )
          .limit(1);

        if (existing[0]) {
          await db
            .update(projectFiles)
            .set({ content: f.content, updatedAt: now })
            .where(
              and(
                eq(projectFiles.id, existing[0].id),
                eq(projectFiles.userId, userId)
              )
            );
        } else {
          await db.insert(projectFiles).values({
            id: `file_${crypto.randomBytes(6).toString("hex")}`,
            projectId,
            userId,
            path: f.path,
            content: f.content,
            updatedAt: now,
          });
        }
      }

      await db
        .update(projects)
        .set({ updatedAt: now })
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
      return;
    }
  }

  const mem = getMem();
  const proj = mem.projects.find(
    (p) => p.id === projectId && p.userId === userId
  );
  if (!proj) return;

  const nowIso = new Date().toISOString();
  proj.updatedAt = nowIso;

  for (const f of files) {
    const existing = mem.files.find(
      (item) =>
        item.projectId === projectId &&
        item.userId === userId &&
        item.path === f.path
    );
    if (existing) {
      existing.content = f.content;
      existing.updatedAt = nowIso;
    } else {
      mem.files.push({
        id: `file_${crypto.randomBytes(6).toString("hex")}`,
        projectId,
        userId,
        path: f.path,
        content: f.content,
        updatedAt: nowIso,
      });
    }
  }
}

export async function appendChatMessage(
  userId: string,
  projectId: string,
  msg: {
    role: "user" | "assistant";
    content: string;
    toolCallsJson?: string | null;
    tokensUsed?: number;
  }
): Promise<StoredChatMessage> {
  const id = `msg_${crypto.randomBytes(6).toString("hex")}`;

  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const now = new Date();
      await db.insert(chatMessages).values({
        id,
        projectId,
        userId,
        role: msg.role,
        content: msg.content,
        toolCallsJson: msg.toolCallsJson || null,
        tokensUsed: msg.tokensUsed || 0,
        createdAt: now,
      });
      return {
        id,
        projectId,
        userId,
        role: msg.role,
        content: msg.content,
        toolCallsJson: msg.toolCallsJson || null,
        tokensUsed: msg.tokensUsed || 0,
        createdAt: now.toISOString(),
      };
    }
  }

  const nowIso = new Date().toISOString();
  const entry: StoredChatMessage = {
    id,
    projectId,
    userId,
    role: msg.role,
    content: msg.content,
    toolCallsJson: msg.toolCallsJson || null,
    tokensUsed: msg.tokensUsed || 0,
    createdAt: nowIso,
  };
  getMem().messages.push(entry);
  return entry;
}

export async function recordUsageAndDeductCredits(
  userId: string,
  projectId: string,
  usage: {
    promptTokens: number;
    completionTokens: number;
    creditsDeducted: number;
  }
): Promise<number> {
  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      await db.insert(usageLedger).values({
        id: `use_${crypto.randomBytes(6).toString("hex")}`,
        userId,
        projectId,
        promptTokens: usage.promptTokens,
        completionTokens: usage.completionTokens,
        creditsDeducted: usage.creditsDeducted,
      });

      const rows = await db
        .select()
        .from(userTable)
        .where(eq(userTable.id, userId))
        .limit(1);
      const current = rows[0]?.creditsRemaining ?? 25;
      const next = Math.max(0, current - usage.creditsDeducted);
      await db
        .update(userTable)
        .set({ creditsRemaining: next, updatedAt: new Date() })
        .where(eq(userTable.id, userId));
      return next;
    }
  }

  const memUsers = getMemoryUserStore();
  const u = memUsers.get(userId);
  if (u) {
    u.creditsRemaining = Math.max(0, u.creditsRemaining - usage.creditsDeducted);
    return u.creditsRemaining;
  }
  return 24;
}

export async function recordSubscriptionOrder(
  userId: string,
  input: {
    plan: string;
    billingCycle: string;
    razorpayOrderId: string;
    amountInr: number;
  }
): Promise<void> {
  const id = `sub_${crypto.randomBytes(6).toString("hex")}`;

  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      await db.insert(subscriptions).values({
        id,
        userId,
        plan: input.plan,
        billingCycle: input.billingCycle,
        razorpayOrderId: input.razorpayOrderId,
        amountInr: input.amountInr,
        status: "created",
      });
      return;
    }
  }

  getMem().subscriptions.push({
    id,
    userId,
    plan: input.plan,
    billingCycle: input.billingCycle,
    razorpayOrderId: input.razorpayOrderId,
    razorpayPaymentId: null,
    amountInr: input.amountInr,
    status: "created",
    createdAt: new Date().toISOString(),
  });
}

export async function activateUserSubscription(
  userId: string,
  input: {
    plan: string;
    creditsToAdd: number;
    storageLimitMb: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
  }
): Promise<void> {
  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      await db
        .update(subscriptions)
        .set({
          razorpayPaymentId: input.razorpayPaymentId,
          status: "paid",
        })
        .where(
          and(
            eq(subscriptions.userId, userId),
            eq(subscriptions.razorpayOrderId, input.razorpayOrderId)
          )
        );

      const rows = await db
        .select()
        .from(userTable)
        .where(eq(userTable.id, userId))
        .limit(1);
      const currentCredits = rows[0]?.creditsRemaining ?? 25;

      await db
        .update(userTable)
        .set({
          plan: input.plan,
          creditsRemaining: currentCredits + input.creditsToAdd,
          storageLimitMb: input.storageLimitMb,
          updatedAt: new Date(),
        })
        .where(eq(userTable.id, userId));
      return;
    }
  }

  const mem = getMem();
  const sub = mem.subscriptions.find(
    (s) => s.userId === userId && s.razorpayOrderId === input.razorpayOrderId
  );
  if (sub) {
    sub.razorpayPaymentId = input.razorpayPaymentId;
    sub.status = "paid";
  }

  const memUsers = getMemoryUserStore();
  const u = memUsers.get(userId);
  if (u) {
    u.plan = input.plan;
    u.creditsRemaining += input.creditsToAdd;
    u.storageLimitMb = input.storageLimitMb;
  }
}

export async function getUserGithubAccessToken(
  userId: string
): Promise<string | null> {
  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const rows = await db
        .select()
        .from(account)
        .where(
          and(eq(account.userId, userId), eq(account.providerId, "github"))
        )
        .limit(1);
      return rows[0]?.accessToken || null;
    }
  }
  return null;
}

export async function updateProjectGithubRepoUrl(
  userId: string,
  projectId: string,
  repoUrl: string
): Promise<void> {
  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      await db
        .update(projects)
        .set({ githubRepoUrl: repoUrl, updatedAt: new Date() })
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
      return;
    }
  }

  const proj = getMem().projects.find(
    (p) => p.id === projectId && p.userId === userId
  );
  if (proj) {
    proj.githubRepoUrl = repoUrl;
    proj.updatedAt = new Date().toISOString();
  }
}
