"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Eye,
  FileCode2,
  FolderOpen,
  GitBranch,
  History,
  Loader2,
  Mic,
  Monitor,
  MousePointerClick,
  Paintbrush,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Rocket,
  RotateCw,
  Save,
  Share2,
  Smartphone,
  Sparkles,
  Type,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";
import type { ActiveSessionUser } from "@/lib/server-session";
import type {
  StoredChatMessage,
  StoredProject,
  StoredProjectFile,
} from "@/lib/workspace-store";

interface StudioWorkspaceProps {
  user: ActiveSessionUser;
  project: StoredProject;
  allProjects: StoredProject[];
  initialFiles: StoredProjectFile[];
  initialMessages: StoredChatMessage[];
  initialPrompt?: string;
}

const FOLLOW_UP_CHIPS = [
  "Add a dark pricing table",
  "Optimize mobile spacing",
  "Add an interactive hero CTA",
];

function parseToolCalls(json: string | null): string[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function renderFormattedText(text: string): React.ReactNode {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-white/[0.08] px-1 py-0.5 font-mono text-[11.5px] text-blue-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function StudioWorkspace({
  user,
  project,
  allProjects,
  initialFiles,
  initialMessages,
  initialPrompt = "",
}: StudioWorkspaceProps) {
  const router = useRouter();
  const { refreshSession } = useAuthModal();
  const [projectsList, setProjectsList] = useState<StoredProject[]>(allProjects);
  const [files, setFiles] = useState<StoredProjectFile[]>(initialFiles);
  const [messages, setMessages] = useState<StoredChatMessage[]>(initialMessages);
  const [creditsRemaining, setCreditsRemaining] = useState<number>(
    user.creditsRemaining
  );

  // Layout & Panels
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [mobilePane, setMobilePane] = useState<"chat" | "preview">("chat");
  const [rightTab, setRightTab] = useState<"preview" | "code" | "files">(
    "preview"
  );
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [selectedRoute, setSelectedRoute] = useState("Homepage");
  const [previewNonce, setPreviewNonce] = useState(1);

  // Dropdowns & Modals
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [showHistoryPopover, setShowHistoryPopover] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  // Code Editor state
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    initialFiles[0]?.path || "index.html"
  );
  const [editorContent, setEditorContent] = useState<string>(
    initialFiles[0]?.content || ""
  );
  const [savingFile, setSavingFile] = useState(false);

  // Prompt & Streaming state
  const [promptInput, setPromptInput] = useState("");
  const [agentMode, setAgentMode] = useState<"build" | "chat">("build");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamThought, setStreamThought] = useState("");
  const [streamTools, setStreamTools] = useState<string[]>([]);
  const [streamText, setStreamText] = useState("");
  const [expandedToolsMap, setExpandedToolsMap] = useState<
    Record<string, boolean>
  >({});

  // Visual Edit Toolbar
  const [activeVisualTool, setActiveVisualTool] = useState<
    "select" | "text" | "style" | null
  >(null);
  const [visualEditText, setVisualEditText] = useState("");

  // Action Toasts
  const [toast, setToast] = useState<string | null>(null);
  const [pushingGithub, setPushingGithub] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const autoTriggeredRef = useRef(false);

  useEffect(() => {
    const activeFile = files.find((f) => f.path === selectedFilePath);
    if (activeFile) {
      setEditorContent(activeFile.content);
    } else if (files[0]) {
      setSelectedFilePath(files[0].path);
      setEditorContent(files[0].content);
    }
  }, [files, selectedFilePath]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamText, streamTools]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const sendPrompt = useCallback(
    async (textToSend: string, modeOverride?: "build" | "chat") => {
      const clean = textToSend.trim();
      if (!clean || isStreaming) return;

      const modeToUse = modeOverride || agentMode;
      const optimisticUserMsg: StoredChatMessage = {
        id: `local_u_${Date.now()}`,
        projectId: project.id,
        userId: user.id,
        role: "user",
        content: clean,
        toolCallsJson: null,
        tokensUsed: 0,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, optimisticUserMsg]);
      setPromptInput("");
      setIsStreaming(true);
      setStreamThought("");
      setStreamTools([]);
      setStreamText("");

      let finalAssistantText = "";
      const collectedTools: string[] = [];

      try {
        const res = await fetch(`/api/studio/${project.id}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: clean, mode: modeToUse }),
        });

        if (!res.ok || !res.body) {
          const errJson = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          showToast(errJson.error || "Unable to process Studio prompt.");
          setIsStreaming(false);
          return;
        }

        const reader = res.body.getReader();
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
              if (line.startsWith("event:")) evt = line.slice(6).trim();
              if (line.startsWith("data:")) dataStr = line.slice(5).trim();
            }

            try {
              const data = JSON.parse(dataStr) as Record<string, unknown>;
              if (evt === "thought" && typeof data.text === "string") {
                setStreamThought(data.text);
              } else if (evt === "tool_call" && typeof data.name === "string") {
                collectedTools.push(data.name);
                setStreamTools((prev) => [...prev, data.name as string]);
              } else if (evt === "token" && typeof data.text === "string") {
                finalAssistantText += data.text;
                setStreamText(finalAssistantText);
              } else if (
                evt === "files_updated" &&
                Array.isArray(data.files)
              ) {
                const updatedList = (
                  data.files as { path: string; content: string }[]
                ).map((f, idx) => ({
                  id: `synced_${idx}_${Date.now()}`,
                  projectId: project.id,
                  userId: user.id,
                  path: f.path,
                  content: f.content,
                  updatedAt: new Date().toISOString(),
                }));
                setFiles(updatedList);
                setPreviewNonce((n) => n + 1);
              } else if (
                evt === "credits" &&
                typeof data.creditsRemaining === "number"
              ) {
                setCreditsRemaining(data.creditsRemaining);
                void refreshSession();
              }
            } catch {
              // Ignore malformed SSE chunks
            }
          }
        }

        const completedAssistantMsg: StoredChatMessage = {
          id: `local_a_${Date.now()}`,
          projectId: project.id,
          userId: user.id,
          role: "assistant",
          content: finalAssistantText || "Workspace updated.",
          toolCallsJson:
            collectedTools.length > 0 ? JSON.stringify(collectedTools) : null,
          tokensUsed: 0,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, completedAssistantMsg]);
      } catch {
        showToast("Connection lost while streaming Studio response.");
      } finally {
        setIsStreaming(false);
        setStreamThought("");
        setStreamTools([]);
        setStreamText("");
      }
    },
    [agentMode, isStreaming, project.id, refreshSession, showToast, user.id]
  );

  // Auto-run initialPrompt passed from `/` or `/product/[slug]` when fresh
  useEffect(() => {
    if (
      initialPrompt.trim() &&
      initialMessages.length === 0 &&
      !autoTriggeredRef.current
    ) {
      autoTriggeredRef.current = true;
      void sendPrompt(initialPrompt.trim(), "build");
    }
  }, [initialMessages.length, initialPrompt, sendPrompt]);

  const handleSaveCodeFile = async () => {
    if (!selectedFilePath) return;
    setSavingFile(true);
    try {
      const res = await fetch(`/api/studio/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: selectedFilePath,
          content: editorContent,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { files?: StoredProjectFile[] };
        if (data.files) setFiles(data.files);
        setPreviewNonce((n) => n + 1);
        showToast(`Saved ${selectedFilePath}`);
      } else {
        showToast("Failed to save file.");
      }
    } finally {
      setSavingFile(false);
    }
  };

  const handleCreateNewProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newProjectName.trim();
    if (!cleanName) return;

    const res = await fetch("/api/studio/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: cleanName }),
    });
    if (res.ok) {
      const data = (await res.json()) as { project: StoredProject };
      setProjectsList((prev) => [data.project, ...prev]);
      setShowNewProjectModal(false);
      setNewProjectName("");
      router.push(`/studio/${data.project.id}`);
    }
  };

  const handleGithubPush = async () => {
    setPushingGithub(true);
    try {
      const res = await fetch(`/api/studio/${project.id}/github-push`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoName: project.slug }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        repoUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        showToast(data.error || "GitHub Push requires GitHub OAuth sign-in.");
      } else if (data.repoUrl) {
        showToast(`Pushed cleanly to ${data.repoUrl}`);
      }
    } catch {
      showToast("GitHub Push request failed.");
    } finally {
      setPushingGithub(false);
    }
  };

  const handleShareCopy = async () => {
    const shareUrl = `${window.location.origin}/api/preview/${project.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      showToast(shareUrl);
    }
  };

  const handleVisualEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visualEditText.trim() || !activeVisualTool) return;
    const prefix =
      activeVisualTool === "select"
        ? "[Visual Element Selection]"
        : activeVisualTool === "text"
          ? "[Text Edit]"
          : "[Style Tweak]";
    void sendPrompt(`${prefix} ${visualEditText.trim()}`, "build");
    setVisualEditText("");
    setActiveVisualTool(null);
  };

  const handleVoiceInput = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      showToast("Voice input requires Chrome, Edge, or Safari SpeechRecognition.");
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = navigator.language || "en-US";
      rec.interimResults = true;
      setIsListening(true);
      rec.onresult = (evt) => {
        const last = evt.results[evt.results.length - 1];
        if (last?.[0]?.transcript) {
          setPromptInput(last[0].transcript);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleUploadFromStudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files;
    if (!picked || picked.length === 0) return;
    const names = Array.from(picked).map((f) => f.name).join(", ");
    setPromptInput((prev) => `${prev} [Attached: ${names}]`.trim());
    setShowPlusMenu(false);
    e.target.value = "";
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#050507] text-white">
      {/* Hidden Studio Upload Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt,.md,.csv,.json,.zip"
        onChange={handleUploadFromStudio}
        className="hidden"
      />

      {/* Mobile View Switcher (<1024px) */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#09090B] px-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src={BRAND_CONFIG.logoPath}
            alt="Deducia"
            width={18}
            height={18}
            className="h-[18px] w-[18px] object-contain"
          />
          <span className="truncate text-[12px] font-semibold">{project.name}</span>
        </Link>
        <div className="inline-flex rounded-lg border border-white/[0.08] bg-black/50 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setMobilePane("chat")}
            className={`rounded-md px-2.5 py-1 ${
              mobilePane === "chat" ? "bg-white/[0.12] text-white" : "text-zinc-400"
            }`}
          >
            Builder
          </button>
          <button
            type="button"
            onClick={() => setMobilePane("preview")}
            className={`rounded-md px-2.5 py-1 ${
              mobilePane === "preview"
                ? "bg-white/[0.12] text-white"
                : "text-zinc-400"
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* Main Split-Screen Container */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT PANE (~36% width on desktop, collapsible) */}
        <aside
          aria-label="Studio chat and agent pane"
          className={`${
            mobilePane === "chat" ? "flex" : "hidden lg:flex"
          } flex-col border-r border-white/[0.08] bg-[#09090B] transition-all duration-200 ${
            leftCollapsed ? "w-full lg:w-[54px]" : "w-full lg:w-[36%] lg:min-w-[340px] lg:max-w-[500px]"
          }`}
        >
          {/* Left Pane Top Header */}
          <div className="relative flex h-12 shrink-0 items-center justify-between border-b border-white/[0.07] px-3">
            {!leftCollapsed ? (
              <>
                <div className="flex min-w-0 items-center gap-2">
                  <Link
                    href="/"
                    title="Back to deducia.com"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] hover:border-white/20"
                  >
                    <Image
                      src={BRAND_CONFIG.logoPath}
                      alt="Deducia logo"
                      width={16}
                      height={16}
                      className="h-4 w-4 object-contain"
                    />
                  </Link>

                  {/* Project Switcher Dropdown */}
                  <div className="relative min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProjectMenu((p) => !p);
                        setShowHistoryPopover(false);
                      }}
                      className="flex h-7 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[12px] font-medium text-white hover:bg-white/[0.08]"
                    >
                      <span className="max-w-[150px] truncate">
                        {project.name}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
                    </button>

                    {showProjectMenu && (
                      <div className="absolute left-0 top-9 z-40 w-60 rounded-xl border border-white/[0.12] bg-[#121216]/95 p-1.5 shadow-2xl backdrop-blur-2xl">
                        <div className="px-2 py-1 text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
                          Your Workspaces
                        </div>
                        <div className="max-h-48 space-y-0.5 overflow-y-auto">
                          {projectsList.map((proj) => (
                            <Link
                              key={proj.id}
                              href={`/studio/${proj.id}`}
                              onClick={() => setShowProjectMenu(false)}
                              className={`flex h-8 items-center justify-between rounded-lg px-2.5 text-[12px] ${
                                proj.id === project.id
                                  ? "bg-white/[0.1] text-white"
                                  : "text-zinc-300 hover:bg-white/[0.06]"
                              }`}
                            >
                              <span className="truncate">{proj.name}</span>
                              {proj.id === project.id && (
                                <Check className="h-3.5 w-3.5 text-blue-300" />
                              )}
                            </Link>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setShowProjectMenu(false);
                            setShowNewProjectModal(true);
                          }}
                          className="mt-1 flex h-8 w-full items-center gap-1.5 rounded-lg border-t border-white/[0.08] px-2.5 text-[12px] font-medium text-blue-300 hover:bg-white/[0.06]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>New Project</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Version History */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setShowHistoryPopover((p) => !p);
                        setShowProjectMenu(false);
                      }}
                      title="Version history"
                      aria-label="Version history"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                    >
                      <History className="h-[15px] w-[15px]" strokeWidth={1.5} />
                    </button>

                    {showHistoryPopover && (
                      <div className="absolute right-0 top-9 z-40 w-60 rounded-xl border border-white/[0.12] bg-[#121216]/95 p-2 shadow-2xl backdrop-blur-2xl">
                        <div className="px-2 py-1 text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
                          Workspace Checkpoints
                        </div>
                        <div className="mt-1 space-y-1 text-[11.5px] text-zinc-300">
                          <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-2">
                            <div className="font-medium text-white">
                              Current Snapshot
                            </div>
                            <div className="text-[10.5px] text-zinc-400">
                              {files.length} files &bull; {messages.length} turns
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLeftCollapsed(true)}
                    title="Collapse builder pane"
                    aria-label="Collapse builder pane"
                    className="hidden h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white lg:flex"
                  >
                    <PanelLeftClose className="h-[15px] w-[15px]" strokeWidth={1.5} />
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setLeftCollapsed(false)}
                title="Expand builder pane"
                aria-label="Expand builder pane"
                className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              >
                <PanelLeftOpen className="h-[15px] w-[15px]" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {!leftCollapsed && (
            <>
              {/* Scrollable Conversation Stream */}
              <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-4">
                {messages.length === 0 && !isStreaming && (
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-[12px] leading-relaxed text-zinc-300">
                    <div className="flex items-center gap-2 font-medium text-white">
                      <Sparkles className="h-3.5 w-3.5 text-pink-300" />
                      <span>Deducia Studio Ready</span>
                    </div>
                    <p className="mt-1.5 text-zinc-400">
                      Describe what to build or modify in{" "}
                      <span className="text-zinc-200">{project.name}</span>.
                      Changes stream live and update the right-hand preview.
                    </p>
                  </div>
                )}

                {messages.map((msg) => {
                  const tools = parseToolCalls(msg.toolCallsJson);
                  const toolsOpen = Boolean(expandedToolsMap[msg.id]);

                  if (msg.role === "user") {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[88%] rounded-2xl border border-white/[0.1] bg-white/[0.08] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-white">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="space-y-2">
                      {tools.length > 0 && (
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedToolsMap((prev) => ({
                                ...prev,
                                [msg.id]: !prev[msg.id],
                              }))
                            }
                            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 text-[11px] text-zinc-300 hover:bg-white/[0.08]"
                          >
                            <Wrench className="h-3 w-3 text-blue-300" />
                            <span>
                              Used {tools.length}{" "}
                              {tools.length === 1 ? "tool" : "tools"}
                            </span>
                            <ChevronDown
                              className={`h-3 w-3 transition-transform ${
                                toolsOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                          {toolsOpen && (
                            <div className="mt-1.5 space-y-1 rounded-xl border border-white/[0.07] bg-black/50 p-2 font-mono text-[10.5px] text-zinc-400">
                              {tools.map((t, idx) => (
                                <div key={`${t}-${idx}`}>&bull; {t}</div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-3 text-[12.5px] leading-relaxed text-zinc-200">
                        {renderFormattedText(msg.content)}
                      </div>

                      {/* File Patch Quick-Action Card */}
                      {tools.some((t) => t.includes("write") || t.includes("edit")) && (
                        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0F0F13] px-3 py-2 text-[11.5px]">
                          <div className="flex items-center gap-2 text-zinc-300">
                            <FileCode2 className="h-3.5 w-3.5 text-blue-300" />
                            <span>Workspace files synced</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setRightTab("code")}
                              className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] text-zinc-200 hover:bg-white/10"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRightTab("preview");
                                setPreviewNonce((n) => n + 1);
                              }}
                              className="rounded-md bg-blue-500/20 px-2 py-0.5 text-[11px] text-blue-200 hover:bg-blue-500/30"
                            >
                              Previewing
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Active Streaming Progress */}
                {isStreaming && (
                  <div className="space-y-2">
                    {streamThought && (
                      <div className="flex items-center gap-2 text-[11.5px] text-zinc-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-pink-300" />
                        <span>{streamThought}</span>
                      </div>
                    )}
                    {streamTools.length > 0 && (
                      <div className="inline-flex h-7 items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 text-[11px] text-blue-200">
                        <Wrench className="h-3 w-3" />
                        <span>Running {streamTools[streamTools.length - 1]}</span>
                      </div>
                    )}
                    {streamText && (
                      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-3 text-[12.5px] leading-relaxed text-zinc-200">
                        {renderFormattedText(streamText)}
                      </div>
                    )}
                  </div>
                )}

                {/* Follow-up Suggestion Chips */}
                {!isStreaming && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {FOLLOW_UP_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => void sendPrompt(chip, "build")}
                        className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                      >
                        + {chip}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Bottom Docked Prompt Bar */}
              <div className="shrink-0 border-t border-white/[0.07] p-3">
                <div className="relative rounded-2xl border border-white/[0.12] bg-[#121216] p-2.5 shadow-inner">
                  <textarea
                    rows={2}
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void sendPrompt(promptInput);
                      }
                    }}
                    placeholder="Ask Deducia..."
                    aria-label="Studio prompt input"
                    className="w-full resize-none bg-transparent px-1.5 text-[12.5px] text-white placeholder:text-zinc-500 focus:outline-none"
                  />

                  <div className="mt-1.5 flex items-center justify-between">
                    <div className="relative flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setShowPlusMenu((p) => !p)}
                        aria-label="Attach context"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.5} />
                      </button>

                      {showPlusMenu && (
                        <div className="absolute bottom-9 left-0 z-30 w-48 rounded-xl border border-white/[0.12] bg-[#16161B] p-1 shadow-2xl">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-[11.5px] text-zinc-200 hover:bg-white/[0.08]"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload from laptop</span>
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setAgentMode((m) => (m === "build" ? "chat" : "build"))
                        }
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 text-[11px] font-medium text-blue-300 hover:bg-white/[0.08]"
                      >
                        <span className="capitalize">{agentMode}</span>
                        <ChevronDown className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleVoiceInput}
                        aria-label="Voice input"
                        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                          isListening
                            ? "bg-pink-500/25 text-pink-200"
                            : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                        }`}
                      >
                        <Mic className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>

                      <button
                        type="button"
                        disabled={isStreaming || !promptInput.trim()}
                        onClick={() => void sendPrompt(promptInput)}
                        aria-label="Send Studio prompt"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-[#3B82F6] to-[#EC4899] text-white transition hover:brightness-110 disabled:opacity-40"
                      >
                        {isStreaming ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Remaining Credits Pill */}
                <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-zinc-400">
                  <span>
                    <strong className="font-medium text-zinc-200">
                      {creditsRemaining} credits
                    </strong>{" "}
                    left &bull; {user.plan.toUpperCase()}
                  </span>
                  <Link
                    href="/plans"
                    className="font-medium text-blue-300 transition hover:text-blue-200"
                  >
                    Upgrade
                  </Link>
                </div>
              </div>
            </>
          )}
        </aside>

        {/* RIGHT PANE (~64% width) */}
        <section
          aria-label="Workspace preview and code pane"
          className={`${
            mobilePane === "preview" ? "flex" : "hidden lg:flex"
          } min-w-0 flex-1 flex-col bg-[#040406]`}
        >
          {/* Right Top Toolbar */}
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#09090B] px-3 overflow-x-auto">
            {/* Left Mode Pills */}
            <div className="inline-flex shrink-0 items-center rounded-lg border border-white/[0.08] bg-black/50 p-0.5 text-[11.5px]">
              <button
                type="button"
                onClick={() => setRightTab("preview")}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 font-medium transition ${
                  rightTab === "preview"
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab("code")}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 font-medium transition ${
                  rightTab === "code"
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Code</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab("files")}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 font-medium transition ${
                  rightTab === "files"
                    ? "bg-white/[0.12] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Files</span>
              </button>
            </div>

            {/* Center Viewport & Route Controls */}
            <div className="hidden items-center gap-1.5 xl:flex">
              <div className="inline-flex rounded-lg border border-white/[0.08] bg-black/50 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewportMode("desktop")}
                  title="Desktop viewport"
                  aria-label="Desktop viewport"
                  className={`flex h-6 w-7 items-center justify-center rounded-md ${
                    viewportMode === "desktop"
                      ? "bg-white/[0.12] text-white"
                      : "text-zinc-400"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  title="Mobile viewport"
                  aria-label="Mobile viewport"
                  className={`flex h-6 w-7 items-center justify-center rounded-md ${
                    viewportMode === "mobile"
                      ? "bg-white/[0.12] text-white"
                      : "text-zinc-400"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPreviewNonce((n) => n + 1)}
                title="Refresh preview"
                aria-label="Refresh preview"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-white"
              >
                <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>

              <select
                aria-label="Preview route"
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                className="h-7 rounded-lg border border-white/[0.08] bg-black/50 px-2 text-[11.5px] text-zinc-200 focus:outline-none"
              >
                <option value="Homepage">Homepage (/)</option>
                <option value="About">About (/about)</option>
              </select>

              <a
                href={`/api/preview/${project.id}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Open preview in new tab"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </div>

            {/* Right Actions */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={pushingGithub}
                onClick={handleGithubPush}
                className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11.5px] font-medium text-zinc-200 hover:bg-white/[0.1] disabled:opacity-50"
              >
                {pushingGithub ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <GitBranch className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
                <span>GitHub Push</span>
              </button>

              <button
                type="button"
                onClick={handleShareCopy}
                className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11.5px] font-medium text-zinc-200 hover:bg-white/[0.1]"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-blue-300" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Share</span>
                  </>
                )}
              </button>

              <Link
                href="/plans"
                className="hidden h-7 items-center rounded-lg border border-blue-400/25 bg-blue-500/10 px-2.5 text-[11.5px] font-medium text-blue-200 hover:bg-blue-500/20 sm:inline-flex"
              >
                Upgrade
              </Link>

              <button
                type="button"
                onClick={() => setShowPublishModal(true)}
                className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white px-3 text-[11.5px] font-semibold text-black hover:bg-zinc-200"
              >
                <Rocket className="h-3 w-3" strokeWidth={2} />
                <span>Publish</span>
              </button>
            </div>
          </div>

          {/* Right Pane Main Stage */}
          <div className="relative flex-1 overflow-hidden p-3">
            {rightTab === "preview" && (
              <div className="relative flex h-full w-full items-center justify-center">
                <div
                  className={`h-full overflow-hidden rounded-2xl border border-white/[0.1] bg-black shadow-2xl transition-all duration-200 ${
                    viewportMode === "mobile" ? "w-[390px] max-w-full" : "w-full"
                  }`}
                >
                  <iframe
                    key={previewNonce}
                    src={`/api/preview/${project.id}?v=${previewNonce}`}
                    title={`${project.name} live preview`}
                    className="h-full w-full border-0 bg-black"
                  />
                </div>

                {/* Floating Bottom Visual-Edit Toolbar */}
                <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2">
                  <AnimatePresence>
                    {activeVisualTool && (
                      <motion.form
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        onSubmit={handleVisualEditSubmit}
                        className="flex w-80 items-center gap-1.5 rounded-xl border border-white/[0.15] bg-[#0B0B0E]/95 p-1.5 shadow-2xl backdrop-blur-2xl sm:w-96"
                      >
                        <input
                          type="text"
                          value={visualEditText}
                          onChange={(e) => setVisualEditText(e.target.value)}
                          placeholder={
                            activeVisualTool === "select"
                              ? "Describe element adjustment..."
                              : activeVisualTool === "text"
                                ? "New headline or copy edit..."
                                : "Color, font, or spacing tweak..."
                          }
                          autoFocus
                          className="h-7 flex-1 bg-transparent px-2 text-[12px] text-white placeholder:text-zinc-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="h-7 rounded-lg bg-gradient-to-r from-[#3B82F6] to-[#EC4899] px-2.5 text-[11px] font-semibold text-white"
                        >
                          Apply
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-[#0B0B0E]/90 p-1 shadow-2xl backdrop-blur-2xl">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveVisualTool((t) =>
                          t === "select" ? null : "select"
                        )
                      }
                      className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium transition ${
                        activeVisualTool === "select"
                          ? "bg-white/[0.14] text-white"
                          : "text-zinc-300 hover:bg-white/[0.06]"
                      }`}
                    >
                      <MousePointerClick className="h-3 w-3" />
                      <span>Select Element</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveVisualTool((t) => (t === "text" ? null : "text"))
                      }
                      className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium transition ${
                        activeVisualTool === "text"
                          ? "bg-white/[0.14] text-white"
                          : "text-zinc-300 hover:bg-white/[0.06]"
                      }`}
                    >
                      <Type className="h-3 w-3" />
                      <span>Text Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveVisualTool((t) =>
                          t === "style" ? null : "style"
                        )
                      }
                      className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium transition ${
                        activeVisualTool === "style"
                          ? "bg-white/[0.14] text-white"
                          : "text-zinc-300 hover:bg-white/[0.06]"
                      }`}
                    >
                      <Paintbrush className="h-3 w-3" />
                      <span>Style Tweaks</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {rightTab === "code" && (
              <div className="grid h-full grid-cols-12 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0B0B0E]">
                <div className="col-span-4 border-r border-white/[0.08] p-2.5 sm:col-span-3">
                  <div className="px-2 py-1 text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
                    Project Tree
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {files.map((f) => (
                      <button
                        key={f.path}
                        type="button"
                        onClick={() => setSelectedFilePath(f.path)}
                        className={`flex h-7 w-full items-center rounded-lg px-2 text-left font-mono text-[11px] ${
                          selectedFilePath === f.path
                            ? "bg-white/[0.1] text-white"
                            : "text-zinc-400 hover:bg-white/[0.05]"
                        }`}
                      >
                        <span className="truncate">{f.path}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-8 flex flex-col sm:col-span-9">
                  <div className="flex h-10 items-center justify-between border-b border-white/[0.08] px-3">
                    <span className="font-mono text-[11.5px] text-zinc-300">
                      {selectedFilePath}
                    </span>
                    <button
                      type="button"
                      disabled={savingFile}
                      onClick={handleSaveCodeFile}
                      className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
                    >
                      {savingFile ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Save className="h-3 w-3" />
                      )}
                      <span>Save &amp; Refresh</span>
                    </button>
                  </div>
                  <textarea
                    value={editorContent}
                    onChange={(e) => setEditorContent(e.target.value)}
                    spellCheck={false}
                    className="flex-1 resize-none bg-transparent p-3 font-mono text-[12px] leading-relaxed text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {rightTab === "files" && (
              <div className="h-full overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0B0B0E] p-4">
                <h2 className="font-heading text-sm font-semibold text-white">
                  Workspace Files ({files.length})
                </h2>
                <div className="mt-3 divide-y divide-white/[0.06] rounded-xl border border-white/[0.08]">
                  {files.map((f) => (
                    <div
                      key={f.path}
                      className="flex items-center justify-between px-4 py-2.5 text-[12px]"
                    >
                      <span className="font-mono text-zinc-200">{f.path}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-zinc-500">
                          {f.content.length} bytes
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFilePath(f.path);
                            setRightTab("code");
                          }}
                          className="rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/10"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Toast Notification */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute right-5 top-5 z-30 flex max-w-sm items-center gap-2 rounded-xl border border-white/[0.14] bg-[#0B0B0E]/95 px-3.5 py-2 text-[12px] text-zinc-100 shadow-2xl backdrop-blur-xl"
                >
                  <span>{toast}</span>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setShowNewProjectModal(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateNewProject}
            className="w-full max-w-sm rounded-2xl border border-white/[0.14] bg-[#0B0B0E] p-5 shadow-2xl"
          >
            <h3 className="font-heading text-base font-semibold text-white">
              New Studio Project
            </h3>
            <input
              type="text"
              required
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="e.g. SaaS Billing Portal"
              autoFocus
              className="mt-3 h-9 w-full rounded-xl border border-white/[0.12] bg-black px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-blue-400/50 focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewProjectModal(false)}
                className="h-8 rounded-lg border border-white/10 px-3 text-[12px] text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 rounded-lg bg-gradient-to-r from-[#3B82F6] to-[#EC4899] px-3.5 text-[12px] font-semibold text-white"
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Publish Modal */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setShowPublishModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/[0.14] bg-[#0B0B0E] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-white">
                Publish {project.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowPublishModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[12.5px] text-zinc-400">
              Your workspace is live for preview at{" "}
              <code className="text-blue-300">/api/preview/{project.id}</code>.
              Upgrade to Pro on <Link href="/plans" className="underline">deducia.com/plans</Link> to bind custom domains and unlimited{" "}
              <code className="text-zinc-200">deducia.site</code> routes.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <a
                href={`/api/preview/${project.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3.5 text-[12px] font-semibold text-black"
              >
                <span>Open Live Preview</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
