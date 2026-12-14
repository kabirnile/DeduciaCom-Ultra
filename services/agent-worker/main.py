import asyncio
import hmac
import json
import os
import re
from pathlib import Path
from typing import Any, AsyncIterator, Dict, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

load_dotenv()

try:
    from google.antigravity import Agent, LocalAgentConfig
    from google.antigravity.hooks import policy

    ANTIGRAVITY_SDK_AVAILABLE = True
except ImportError:
    Agent = None  # type: ignore[assignment]
    LocalAgentConfig = None  # type: ignore[assignment]
    policy = None  # type: ignore[assignment]
    ANTIGRAVITY_SDK_AVAILABLE = False

WORKSPACES_ROOT = Path(os.getenv("WORKSPACES_ROOT", "/workspaces")).resolve()
INTERNAL_WORKER_SECRET = os.getenv("INTERNAL_WORKER_SECRET", "").strip()
SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9_-]{1,128}$")

app = FastAPI(title="Deducia Antigravity Worker", version="1.0.0")


class WorkspaceFileInput(BaseModel):
    path: str
    content: str


class AgentStreamRequest(BaseModel):
    user_id: str
    project_id: str
    project_name: str = "Deducia Project"
    prompt: str
    mode: str = "build"
    files: List[WorkspaceFileInput] = Field(default_factory=list)


def _format_sse(event: str, data: Dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


def _resolve_workspace_dir(user_id: str, project_id: str) -> Path:
    if not SAFE_ID_RE.match(user_id) or not SAFE_ID_RE.match(project_id):
        raise HTTPException(status_code=400, detail="Invalid tenant or project identifier.")

    WORKSPACES_ROOT.mkdir(parents=True, exist_ok=True)
    target = (WORKSPACES_ROOT / user_id / project_id).resolve()

    if not str(target).startswith(str(WORKSPACES_ROOT) + os.sep):
        raise HTTPException(status_code=403, detail="Workspace path outside sandbox root.")

    target.mkdir(parents=True, exist_ok=True)
    return target


def _safe_join_workspace(workspace_dir: Path, rel_path: str) -> Optional[Path]:
    cleaned = rel_path.strip().lstrip("/\\")
    if not cleaned or ".." in Path(cleaned).parts:
        return None
    resolved = (workspace_dir / cleaned).resolve()
    if resolved == workspace_dir or not str(resolved).startswith(str(workspace_dir) + os.sep):
        return None
    return resolved


def _read_workspace_snapshot(workspace_dir: Path) -> List[Dict[str, str]]:
    snapshot: List[Dict[str, str]] = []
    for file_path in sorted(workspace_dir.rglob("*")):
        if file_path.is_file():
            rel = file_path.relative_to(workspace_dir).as_posix()
            if rel.startswith(".") or "/." in rel:
                continue
            try:
                content = file_path.read_text(encoding="utf-8")
                if len(content) <= 200_000:
                    snapshot.append({"path": rel, "content": content})
            except UnicodeDecodeError:
                continue
    return snapshot


def _build_demo_app_html(project_name: str, prompt: str) -> str:
    safe_title = (
        project_name.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    )
    safe_prompt = (
        prompt.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{safe_title}</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      font-family: -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", "Segoe UI", sans-serif;
      background: #000000;
      color: #ffffff;
      min-height: 100vh;
      padding: 28px;
      background-image: radial-gradient(circle at 18% 18%, rgba(59,130,246,0.28), transparent 45%),
                        radial-gradient(circle at 82% 80%, rgba(236,72,153,0.28), transparent 48%);
    }}
    .shell {{
      max-width: 960px;
      margin: 0 auto;
      border-radius: 20px;
      border: 1px solid rgba(255,255,255,0.12);
      background: rgba(12,12,16,0.82);
      backdrop-filter: blur(24px);
      padding: 32px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.12), 0 24px 64px rgba(0,0,0,0.75);
    }}
    .badge {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.05);
      font-size: 12px;
      color: #93c5fd;
    }}
    h1 {{ margin-top: 18px; font-size: 32px; letter-spacing: -0.02em; }}
    p.lead {{ margin-top: 10px; color: #a1a1aa; font-size: 14px; line-height: 1.6; }}
    .grid {{
      margin-top: 26px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
    }}
    .card {{
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,0.09);
      background: rgba(255,255,255,0.03);
      padding: 18px;
    }}
    .card h3 {{ font-size: 14px; margin-bottom: 6px; color: #ffffff; }}
    .card p {{ font-size: 12.5px; color: #a1a1aa; line-height: 1.5; }}
    .cta {{
      margin-top: 24px;
      display: inline-block;
      padding: 10px 18px;
      border-radius: 999px;
      background: linear-gradient(90deg, #3b82f6, #ec4899);
      color: #ffffff;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
    }}
  </style>
</head>
<body>
  <div class="shell">
    <span class="badge">Deducia Studio Live Preview</span>
    <h1>{safe_title}</h1>
    <p class="lead">Generated inside your isolated tenant workspace from prompt: &ldquo;{safe_prompt}&rdquo;</p>
    <div class="grid">
      <div class="card">
        <h3>Responsive Architecture</h3>
        <p>Modular layout tuned for desktop and mobile viewports with liquid-glass dark surfaces.</p>
      </div>
      <div class="card">
        <h3>Isolated Workspace</h3>
        <p>Tenant-scoped source tree synced to PostgreSQL and ready for one-click GitHub push.</p>
      </div>
      <div class="card">
        <h3>Live Iteration</h3>
        <p>Continue refining components, copy, or styling directly from the Studio chat pane.</p>
      </div>
    </div>
    <a href="#ready" class="cta">Interactive Preview Ready</a>
  </div>
</body>
</html>
"""


def _verify_worker_secret(x_worker_secret: Optional[str]) -> None:
    if not INTERNAL_WORKER_SECRET:
        return
    if not x_worker_secret or not hmac.compare_digest(
        x_worker_secret.encode("utf-8"), INTERNAL_WORKER_SECRET.encode("utf-8")
    ):
        raise HTTPException(status_code=401, detail="Unauthorized worker secret.")


async def _run_antigravity_stream(
    req: AgentStreamRequest, workspace_dir: Path
) -> AsyncIterator[str]:
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    gcp_project = os.getenv("GOOGLE_CLOUD_PROJECT", "").strip()
    gcp_location = os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1").strip()
    use_vertex = os.getenv("ANTIGRAVITY_VERTEX", "true").lower() == "true"

    # Sync existing project files into the isolated workspace
    for f in req.files:
        dest = _safe_join_workspace(workspace_dir, f.path)
        if dest is not None:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(f.content, encoding="utf-8")

    if ANTIGRAVITY_SDK_AVAILABLE and (gemini_key or gcp_project):
        queue: asyncio.Queue[Optional[str]] = asyncio.Queue()

        async def _execute_agent() -> None:
            try:
                config_kwargs: Dict[str, Any] = {
                    "workspaces": [str(workspace_dir)],
                    "system_instructions": (
                        "You are Deducia Studio's full-stack software builder running inside an isolated "
                        "tenant workspace. Always keep a clean previewable `index.html` alongside modular "
                        "`src/app/page.tsx` and styles when building or updating web apps."
                    ),
                    "policies": [
                        policy.workspace_only(),
                        policy.allow("view_file"),
                        policy.allow("edit_file"),
                        policy.allow("write_file"),
                        policy.allow("list_dir"),
                    ],
                }
                if use_vertex:
                    config_kwargs["vertex"] = True
                if gemini_key:
                    config_kwargs["api_key"] = gemini_key
                elif gcp_project:
                    config_kwargs["project"] = gcp_project
                    config_kwargs["location"] = gcp_location

                config = LocalAgentConfig(**config_kwargs)
                full_text_parts: List[str] = []

                async with Agent(config) as agent:
                    mode_prefix = (
                        "[Chat Mode - explain clearly without destructive edits] "
                        if req.mode == "chat"
                        else "[Build Mode - edit workspace files and produce clean runnable code] "
                    )
                    response = await agent.chat(f"{mode_prefix}{req.prompt}")

                    async def _pump_thoughts() -> None:
                        async for thought in response.thoughts:
                            await queue.put(_format_sse("thought", {"text": str(thought)}))

                    async def _pump_tools() -> None:
                        async for tool in response.tool_calls:
                            name = getattr(tool, "name", str(tool))
                            await queue.put(_format_sse("tool_call", {"name": str(name)}))

                    async def _pump_tokens() -> None:
                        async for token in response:
                            s = str(token)
                            full_text_parts.append(s)
                            await queue.put(_format_sse("token", {"text": s}))

                    await asyncio.gather(_pump_thoughts(), _pump_tools(), _pump_tokens())

                updated_files = _read_workspace_snapshot(workspace_dir)
                await queue.put(_format_sse("files_updated", {"files": updated_files}))

                prompt_tokens = max(60, len(req.prompt.split()) * 4)
                completion_tokens = max(80, sum(len(p.split()) for p in full_text_parts) * 2)
                await queue.put(
                    _format_sse(
                        "usage",
                        {
                            "promptTokens": prompt_tokens,
                            "completionTokens": completion_tokens,
                            "creditsDeducted": 1,
                        },
                    )
                )
                await queue.put(_format_sse("done", {"ok": True}))
            except Exception as exc:
                await queue.put(
                    _format_sse(
                        "token",
                        {
                            "text": f"Workspace synced. Note: Antigravity SDK returned `{exc}`."
                        },
                    )
                )
                await queue.put(_format_sse("done", {"ok": False}))
            finally:
                await queue.put(None)

        task = asyncio.create_task(_execute_agent())
        while True:
            item = await queue.get()
            if item is None:
                break
            yield item
        await task
        return

    # Safe Fallback Builder when GEMINI_API_KEY / GCP ADC is not configured yet
    yield _format_sse(
        "thought",
        {
            "text": (
                f"Analyzing prompt for {req.project_name} in isolated tenant workspace "
                f"({req.mode} mode)..."
            )
        },
    )
    await asyncio.sleep(0.15)

    yield _format_sse("tool_call", {"name": "list_dir"})
    await asyncio.sleep(0.1)
    yield _format_sse("tool_call", {"name": "write_file:index.html"})
    await asyncio.sleep(0.12)

    preview_html = _build_demo_app_html(req.project_name, req.prompt)
    index_path = workspace_dir / "index.html"
    index_path.write_text(preview_html, encoding="utf-8")

    app_tsx_path = workspace_dir / "src" / "app" / "page.tsx"
    app_tsx_path.parent.mkdir(parents=True, exist_ok=True)
    if not app_tsx_path.exists() or req.mode == "build":
        app_tsx_path.write_text(
            f'''import React from "react";

export default function AppPage() {{
  return (
    <main className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-semibold">{req.project_name}</h1>
      <p className="mt-2 text-zinc-400">{req.prompt.replace('"', "'")}</p>
    </main>
  );
}}
''',
            encoding="utf-8",
        )

    reply_chunks = [
        f"Updated **{req.project_name}** workspace for your request: ",
        f'"{req.prompt.strip()}". ',
        "Generated a responsive dark-glass `index.html` preview and synced `src/app/page.tsx`. ",
        "Add `GEMINI_API_KEY` in `.env` to enable full Gemini + Google Antigravity SDK autonomous edits.",
    ]
    for chunk in reply_chunks:
        yield _format_sse("token", {"text": chunk})
        await asyncio.sleep(0.06)

    updated_files = _read_workspace_snapshot(workspace_dir)
    yield _format_sse("files_updated", {"files": updated_files})
    yield _format_sse(
        "usage",
        {
            "promptTokens": max(40, len(req.prompt.split()) * 3),
            "completionTokens": 120,
            "creditsDeducted": 1,
        },
    )
    yield _format_sse("done", {"ok": True})


@app.get("/health")
async def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "antigravity_sdk": ANTIGRAVITY_SDK_AVAILABLE,
        "workspaces_root": str(WORKSPACES_ROOT),
    }


@app.post("/api/agent/stream")
async def stream_agent(
    payload: AgentStreamRequest,
    x_worker_secret: Optional[str] = Header(default=None),
) -> StreamingResponse:
    _verify_worker_secret(x_worker_secret)
    workspace_dir = _resolve_workspace_dir(payload.user_id, payload.project_id)

    return StreamingResponse(
        _run_antigravity_stream(payload, workspace_dir),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
