import {
  appendChatMessage,
  getUserProjectWithData,
  recordUsageAndDeductCredits,
  saveUserProjectFiles,
} from "@/lib/workspace-store";
import { getActiveSession } from "@/lib/server-session";

function encodeSse(event: string, data: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(
    `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
  );
}

function buildFallbackGeneratedHtml(
  projectName: string,
  prompt: string,
  existingHtml?: string
): string {
  const safeTitle = projectName
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safePrompt = prompt
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lower = prompt.toLowerCase();
  const isEcommerce =
    lower.includes("commerce") || lower.includes("store") || lower.includes("shop");
  const isPricing = lower.includes("pricing") || lower.includes("plan");

  const extraSection = isPricing
    ? `<section style="margin-top:24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px">
        <div class="card"><h3>Starter</h3><p style="font-size:20px;color:#fff;margin:8px 0">₹499/mo</p><p>100 credits · Custom domains</p></div>
        <div class="card" style="border-color:rgba(236,72,153,0.4)"><h3>Business</h3><p style="font-size:20px;color:#fff;margin:8px 0">₹4,499/mo</p><p>500 credits · Team workspace</p></div>
      </section>`
    : isEcommerce
      ? `<section style="margin-top:24px;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px">
          <div class="card"><h3>Multi-Region Catalog</h3><p>INR / USD / EUR automatic tax &amp; localized checkout.</p></div>
          <div class="card"><h3>Live Cart &amp; Orders</h3><p>Saga-safe inventory reservation &amp; fulfillment tracking.</p></div>
        </section>`
      : "";

  if (existingHtml && existingHtml.includes("</main>")) {
    const noteCard = `<div style="margin-top:16px;border-radius:14px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.03);padding:16px">
      <div style="font-size:11px;color:#93c5fd;margin-bottom:4px">Latest Studio Update</div>
      <div style="font-size:13px;color:#e4e4e7">${safePrompt}</div>
    </div>${extraSection}`;
    return existingHtml.replace("</main>", `${noteCard}</main>`);
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background: #000000;
      color: #ffffff;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      padding: 28px;
      background-image: radial-gradient(circle at 15% 15%, rgba(59, 130, 246, 0.25), transparent 45%),
                        radial-gradient(circle at 85% 85%, rgba(236, 72, 153, 0.25), transparent 45%);
    }
    .frame {
      max-width: 940px;
      margin: 0 auto;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(11, 11, 14, 0.86);
      padding: 32px;
      backdrop-filter: blur(22px);
    }
    .pill {
      display: inline-flex;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      background: rgba(255, 255, 255, 0.05);
      padding: 4px 12px;
      font-size: 11.5px;
      color: #93c5fd;
    }
    h1 { margin-top: 16px; font-size: 28px; letter-spacing: -0.02em; }
    p.lead { margin-top: 10px; font-size: 13.5px; line-height: 1.6; color: #a1a1aa; }
    .card {
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.09);
      background: rgba(255, 255, 255, 0.03);
      padding: 16px;
    }
    .card h3 { font-size: 14px; color: #fff; margin-bottom: 4px; }
    .card p { font-size: 12.5px; color: #a1a1aa; line-height: 1.5; }
  </style>
</head>
<body>
  <main class="frame">
    <span class="pill">Deducia Studio Live Build</span>
    <h1>${safeTitle}</h1>
    <p class="lead">${safePrompt}</p>
    ${extraSection}
  </main>
</body>
</html>`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ projectId: string }> }
) {
  const session = await getActiveSession();
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { projectId } = await context.params;
  const projectData = await getUserProjectWithData(session.id, projectId);
  if (!projectData) {
    return new Response(JSON.stringify({ error: "Project not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (session.creditsRemaining <= 0) {
    return new Response(
      JSON.stringify({
        error: "Out of Studio credits. Upgrade your plan on /plans.",
      }),
      { status: 402, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: { prompt?: string; mode?: string };
  try {
    body = (await request.json()) as { prompt?: string; mode?: string };
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const prompt = body.prompt?.trim() || "";
  const mode = body.mode === "chat" ? "chat" : "build";
  if (!prompt) {
    return new Response(JSON.stringify({ error: "Prompt is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  await appendChatMessage(session.id, projectId, {
    role: "user",
    content: prompt,
  });

  const workerUrl =
    process.env.AGENT_WORKER_URL?.trim() || "http://agent-worker:8000";
  const workerSecret = process.env.INTERNAL_WORKER_SECRET?.trim() || "";

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let assistantReply = "";
      const recordedTools: string[] = [];
      let usageData = {
        promptTokens: Math.max(45, prompt.split(/\s+/).length * 4),
        completionTokens: 110,
        creditsDeducted: 1,
      };

      const sendToWorker = async (): Promise<boolean> => {
        try {
          const workerRes = await fetch(`${workerUrl}/api/agent/stream`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(workerSecret ? { "x-worker-secret": workerSecret } : {}),
            },
            body: JSON.stringify({
              user_id: session.id,
              project_id: projectId,
              project_name: projectData.project.name,
              prompt,
              mode,
              files: projectData.files.map((f) => ({
                path: f.path,
                content: f.content,
              })),
            }),
          });

          if (!workerRes.ok || !workerRes.body) {
            return false;
          }

          const reader = workerRes.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            const blocks = buffer.split("\n\n");
            buffer = blocks.pop() || "";

            for (const block of blocks) {
              const lines = block.split("\n");
              let evt = "message";
              let dataStr = "{}";
              for (const line of lines) {
                if (line.startsWith("event:")) {
                  evt = line.slice(6).trim();
                } else if (line.startsWith("data:")) {
                  dataStr = line.slice(5).trim();
                }
              }

              try {
                const parsed = JSON.parse(dataStr) as Record<string, unknown>;
                if (evt === "token" && typeof parsed.text === "string") {
                  assistantReply += parsed.text;
                } else if (evt === "tool_call" && typeof parsed.name === "string") {
                  recordedTools.push(parsed.name);
                } else if (
                  evt === "files_updated" &&
                  Array.isArray(parsed.files)
                ) {
                  const filesToSave = (
                    parsed.files as { path?: string; content?: string }[]
                  ).filter(
                    (f): f is { path: string; content: string } =>
                      typeof f.path === "string" && typeof f.content === "string"
                  );
                  await saveUserProjectFiles(session.id, projectId, filesToSave);
                } else if (evt === "usage") {
                  usageData = {
                    promptTokens: Number(parsed.promptTokens) || 50,
                    completionTokens: Number(parsed.completionTokens) || 100,
                    creditsDeducted: Number(parsed.creditsDeducted) || 1,
                  };
                }
                controller.enqueue(encodeSse(evt, parsed));
              } catch {
                // Skip malformed frame
              }
            }
          }
          return true;
        } catch {
          return false;
        }
      };

      const workerHandled = await sendToWorker();

      if (!workerHandled) {
        // Local fallback builder when Python worker container is not running
        controller.enqueue(
          encodeSse("thought", {
            text: `Planning ${mode} changes for ${projectData.project.name}...`,
          })
        );
        recordedTools.push("inspect_workspace");
        controller.enqueue(
          encodeSse("tool_call", { name: "inspect_workspace" })
        );

        const updatedFiles = projectData.files.map((f) => ({
          path: f.path,
          content: f.content,
        }));

        if (mode === "build") {
          recordedTools.push("write_file:index.html");
          controller.enqueue(
            encodeSse("tool_call", { name: "write_file:index.html" })
          );

          const existingHtml = updatedFiles.find(
            (f) => f.path === "index.html"
          )?.content;
          const nextHtml = buildFallbackGeneratedHtml(
            projectData.project.name,
            prompt,
            existingHtml
          );

          const idx = updatedFiles.findIndex((f) => f.path === "index.html");
          if (idx >= 0) {
            updatedFiles[idx] = { path: "index.html", content: nextHtml };
          } else {
            updatedFiles.push({ path: "index.html", content: nextHtml });
          }

          await saveUserProjectFiles(session.id, projectId, updatedFiles);
          controller.enqueue(
            encodeSse("files_updated", { files: updatedFiles })
          );

          assistantReply = `Applied updates to **${projectData.project.name}** for "${prompt}" and refreshed the live preview.`;
        } else {
          assistantReply = `Reviewed your workspace **${projectData.project.name}** (${updatedFiles.length} files). Ready to apply changes whenever you switch to Build mode.`;
        }

        controller.enqueue(encodeSse("token", { text: assistantReply }));
        controller.enqueue(encodeSse("usage", usageData));
        controller.enqueue(encodeSse("done", { ok: true }));
      }

      const remainingCredits = await recordUsageAndDeductCredits(
        session.id,
        projectId,
        usageData
      );

      await appendChatMessage(session.id, projectId, {
        role: "assistant",
        content: assistantReply || "Workspace updated.",
        toolCallsJson:
          recordedTools.length > 0 ? JSON.stringify(recordedTools) : null,
        tokensUsed: usageData.promptTokens + usageData.completionTokens,
      });

      controller.enqueue(
        encodeSse("credits", { creditsRemaining: remainingCredits })
      );
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
