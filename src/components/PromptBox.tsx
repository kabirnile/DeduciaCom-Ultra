"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FileText,
  FolderArchive,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Mic,
  Plus,
  Search,
  Square,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  PROMPT_PLACEHOLDERS,
  VOICE_LANGUAGES,
  type VoiceLanguageOption,
} from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";

const AGENT_MODES = ["Agent", "Architect", "Builder", "Deploy"] as const;
const ALLOWED_DOC_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".md",
  ".csv",
  ".json",
  ".zip",
];

const PRODUCT_CONTEXT_BLUEPRINTS = [
  { id: "ecommerce", label: "E-Commerce", hint: "Headless storefronts, carts & OMS" },
  { id: "crm", label: "CRM", hint: "Pipelines, deals & customer records" },
  { id: "lms", label: "LMS", hint: "Courses, cohorts & assessments" },
  { id: "resume", label: "Resume Builder", hint: "ATS optimization & portfolio export" },
] as const;

const STARTER_PILLS = [
  {
    id: "app",
    label: "Create an app",
    prefix: "Create a full-stack web application that ",
    icon: "app",
  },
  {
    id: "image",
    label: "Create an image",
    prefix: "Create a high-resolution image of ",
    icon: "image",
  },
  {
    id: "video",
    label: "Create a video",
    prefix: "Create a cinematic video showcasing ",
    icon: "video",
  },
] as const;

interface AttachedContextItem {
  id: string;
  label: string;
  kind: "image" | "document" | "import" | "product";
}

interface SpeechRecognitionResultAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionResultAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function classifyAllowedFile(file: File): "image" | "document" | null {
  if (file.type.startsWith("image/")) {
    return "image";
  }
  const lower = file.name.toLowerCase();
  if (ALLOWED_DOC_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    return "document";
  }
  return null;
}

function renderPillIcon(kind: (typeof STARTER_PILLS)[number]["icon"]) {
  const props = { className: "h-3.5 w-3.5 text-zinc-300", strokeWidth: 1.5 };
  switch (kind) {
    case "app":
      return <LayoutGrid {...props} />;
    case "image":
      return <ImageIcon {...props} />;
    case "video":
      return <Video {...props} />;
  }
}

export function PromptBox() {
  const router = useRouter();
  const { openLoginModal, setPendingPrompt, sessionUser } = useAuthModal();
  const [creatingStudio, setCreatingStudio] = useState(false);
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [selectedMode, setSelectedMode] =
    useState<(typeof AGENT_MODES)[number]>("Agent");
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [popoverView, setPopoverView] = useState<"menu" | "import" | "product">(
    "menu"
  );
  const [menuSearch, setMenuSearch] = useState("");
  const [importInput, setImportInput] = useState("");
  const [showModes, setShowModes] = useState(false);
  const [showVoiceLangMenu, setShowVoiceLangMenu] = useState(false);
  const [selectedLang, setSelectedLang] = useState<VoiceLanguageOption>(
    VOICE_LANGUAGES[0]
  );
  const [isListening, setIsListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<AttachedContextItem[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef("");
  const finalTranscriptRef = useRef("");

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % PROMPT_PLACEHOLDERS.length);
    }, 3400);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowPlusMenu(false);
        setShowModes(false);
        setShowVoiceLangMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const resizeTextarea = useCallback((element: HTMLTextAreaElement | null) => {
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`;
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  const startListening = useCallback(
    (langOption: VoiceLanguageOption) => {
      setNotice(null);
      const Ctor = getSpeechRecognitionCtor();

      if (!Ctor) {
        setNotice(
          "Voice transcription is unavailable in this browser. Type your prompt above or try Chrome/Edge."
        );
        return;
      }

      try {
        const recognition = new Ctor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang =
          langOption.bcp47 ||
          (typeof navigator !== "undefined" ? navigator.language : "en-US") ||
          "en-US";

        baseTextRef.current = value.trim();
        finalTranscriptRef.current = "";

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let interim = "";
          let addedFinal = "";

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const res = event.results[i];
            const text = res[0]?.transcript || "";
            if (res.isFinal) {
              addedFinal += text;
            } else {
              interim += text;
            }
          }

          if (addedFinal) {
            finalTranscriptRef.current =
              `${finalTranscriptRef.current} ${addedFinal}`.trim();
          }

          const combinedSpeech =
            `${finalTranscriptRef.current} ${interim}`.trim();
          const fullText = [baseTextRef.current, combinedSpeech]
            .filter(Boolean)
            .join(" ")
            .trim();

          setValue(fullText);
          setPendingPrompt(fullText);
          window.requestAnimationFrame(() => resizeTextarea(textareaRef.current));
        };

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          const err = event.error || "unknown";
          if (err === "not-allowed" || err === "service-not-allowed") {
            setNotice(
              "Microphone access denied. Allow mic permission in browser settings or type directly."
            );
          } else if (err !== "aborted") {
            setNotice(
              "Could not capture voice input cleanly. Try speaking again or type your prompt."
            );
          }
          setIsListening(false);
          recognitionRef.current = null;
        };

        recognition.onend = () => {
          setIsListening(false);
          recognitionRef.current = null;
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      } catch {
        setNotice(
          "Unable to initialize browser SpeechRecognition. Please type your prompt."
        );
        setIsListening(false);
      }
    },
    [resizeTextarea, setPendingPrompt, value]
  );

  const handleToggleMic = () => {
    setShowPlusMenu(false);
    setShowModes(false);
    setShowVoiceLangMenu(false);
    if (isListening) {
      stopListening();
    } else {
      startListening(selectedLang);
    }
  };

  const handleLanguageSelect = (option: VoiceLanguageOption) => {
    setSelectedLang(option);
    setShowVoiceLangMenu(false);
    if (isListening) {
      stopListening();
      window.setTimeout(() => {
        startListening(option);
      }, 120);
    }
  };

  const handleTogglePlusMenu = () => {
    setShowModes(false);
    setShowVoiceLangMenu(false);
    setShowPlusMenu((prev) => {
      const next = !prev;
      if (next) {
        setPopoverView("menu");
        setMenuSearch("");
      }
      return next;
    });
  };

  const handleTriggerFileUpload = () => {
    setShowPlusMenu(false);
    fileInputRef.current?.click();
  };

  const handleFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const accepted: AttachedContextItem[] = [];
    let rejectedCount = 0;

    Array.from(fileList).forEach((file) => {
      const kind = classifyAllowedFile(file);
      if (kind) {
        accepted.push({
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
          label: file.name,
          kind,
        });
      } else {
        rejectedCount += 1;
      }
    });

    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted]);
    }
    if (rejectedCount > 0) {
      setNotice(
        "Only images, documents (.pdf, .doc, .docx, .txt, .md, .csv, .json), and .zip archives can be attached."
      );
    } else {
      setNotice(null);
    }

    event.target.value = "";
  };

  const handleAddImportContext = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = importInput.trim();
    if (!cleaned) return;

    const shortDisplay = cleaned.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    setAttachments((prev) => [
      ...prev,
      {
        id: `import-${Date.now()}`,
        label: `Imported: ${shortDisplay}`,
        kind: "import",
      },
    ]);
    setImportInput("");
    setShowPlusMenu(false);
    setPopoverView("menu");
    textareaRef.current?.focus();
  };

  const handleAddProductContext = (label: string) => {
    setAttachments((prev) => {
      const badgeLabel = `Product: ${label}`;
      if (prev.some((item) => item.label === badgeLabel)) return prev;
      return [
        ...prev,
        {
          id: `product-${label}-${Date.now()}`,
          label: badgeLabel,
          kind: "product",
        },
      ];
    });
    setShowPlusMenu(false);
    setPopoverView("menu");
    textareaRef.current?.focus();
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleStarterPillClick = (prefix: string) => {
    setShowPlusMenu(false);
    setShowModes(false);
    setShowVoiceLangMenu(false);
    setValue(prefix);
    setPendingPrompt(prefix);
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        resizeTextarea(el);
        el.focus();
        el.setSelectionRange(prefix.length, prefix.length);
      }
    });
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value;
    setValue(next);
    setPendingPrompt(next);
    resizeTextarea(event.target);
  };

  const handleSubmit = async () => {
    if (isListening) {
      stopListening();
    }
    const trimmed = value.trim();
    const contextSummary =
      attachments.length > 0
        ? `[Context: ${attachments.map((a) => a.label).join(", ")}]`
        : "";
    const finalPrompt = [trimmed, contextSummary].filter(Boolean).join(" ");

    setPendingPrompt(finalPrompt);
    setShowPlusMenu(false);
    setShowModes(false);
    setShowVoiceLangMenu(false);

    if (sessionUser) {
      setCreatingStudio(true);
      try {
        const derivedName =
          (trimmed || "Deducia Project")
            .split(/\s+/)
            .slice(0, 5)
            .join(" ")
            .slice(0, 48) || "Deducia Project";
        const res = await fetch("/api/studio/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: derivedName,
            initialPrompt: finalPrompt,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { project?: { id: string } };
          if (data.project?.id) {
            setPendingPrompt("");
            router.push(
              `/studio/${data.project.id}?initialPrompt=${encodeURIComponent(
                finalPrompt
              )}`
            );
            return;
          }
        }
      } catch {
        // Fall through to studio query redirect
      } finally {
        setCreatingStudio(false);
      }
      router.push(
        finalPrompt
          ? `/studio?initialPrompt=${encodeURIComponent(finalPrompt)}`
          : "/studio"
      );
      return;
    }

    openLoginModal(finalPrompt, "/studio");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const normalizedMenuSearch = menuSearch.trim().toLowerCase();

  const filteredActions = useMemo(() => {
    const actions = [
      {
        id: "import",
        title: "Import project to Deducia",
        keywords: "import project github repo url website archive",
      },
      {
        id: "upload",
        title: "Upload from laptop",
        keywords: "upload laptop file image document pdf zip",
      },
      {
        id: "product",
        title: "Add product context",
        keywords: "add product context blueprint ecommerce crm lms resume",
      },
    ];
    if (!normalizedMenuSearch) return actions;
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(normalizedMenuSearch) ||
        a.keywords.includes(normalizedMenuSearch)
    );
  }, [normalizedMenuSearch]);

  const filteredProductBlueprints = useMemo(() => {
    if (!normalizedMenuSearch) return PRODUCT_CONTEXT_BLUEPRINTS;
    return PRODUCT_CONTEXT_BLUEPRINTS.filter(
      (p) =>
        p.label.toLowerCase().includes(normalizedMenuSearch) ||
        p.hint.toLowerCase().includes(normalizedMenuSearch)
    );
  }, [normalizedMenuSearch]);

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-[660px]">
      {/* Hidden File Upload Input (triggered via "Upload from laptop") */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt,.md,.csv,.json,.zip"
        onChange={handleFilesSelected}
        aria-label="Upload from laptop"
        className="hidden"
      />

      {/* Floating Prompt Box */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0, scale: focused || isListening ? 1.008 : 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
        className={`relative z-20 rounded-[22px] border bg-[#101014]/88 backdrop-blur-2xl transition-colors ${
          isListening
            ? "border-[#EC4899]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_80px_rgba(236,72,153,0.22)]"
            : focused
              ? "border-white/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_80px_rgba(0,0,0,0.65)]"
              : "border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_24px_65px_rgba(0,0,0,0.55)]"
        }`}
      >
        {/* Live Voice Listening Status Bar */}
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-b border-white/[0.07]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11.5px]">
                <div className="flex items-center gap-2">
                  <div className="flex h-3.5 items-center gap-0.5" aria-hidden="true">
                    {[0.6, 1, 0.75, 0.95, 0.55].map((heightFactor, idx) => (
                      <motion.span
                        key={idx}
                        animate={{
                          scaleY: [0.35, heightFactor, 0.4, 1, 0.35],
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.9 + idx * 0.12,
                          ease: "easeInOut",
                        }}
                        className="h-3 w-[2px] origin-center rounded-full bg-gradient-to-t from-[#3B82F6] to-[#EC4899]"
                      />
                    ))}
                  </div>
                  <span className="font-medium text-pink-200">
                    Listening ({selectedLang.shortLabel}) &bull; Speak in English,
                    हिंदी, or any language
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={stopListening}
                    className="inline-flex h-6 items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-2.5 text-[11px] font-medium text-zinc-200 transition hover:bg-white/[0.14]"
                  >
                    <Square className="h-2.5 w-2.5 fill-current" />
                    <span>Stop</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex h-6 items-center gap-1 rounded-full bg-gradient-to-r from-[#3B82F6] to-[#EC4899] px-2.5 text-[11px] font-semibold text-white shadow-sm transition hover:brightness-110"
                  >
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Removable Attachment & Context Pills */}
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap gap-1.5 px-4 pt-3"
            >
              {attachments.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.06] pl-2.5 pr-1.5 text-[11.5px] text-zinc-200"
                >
                  {item.kind === "image" && (
                    <ImageIcon className="h-3.5 w-3.5 text-blue-300" strokeWidth={1.5} />
                  )}
                  {item.kind === "document" && (
                    <FileText className="h-3.5 w-3.5 text-pink-300" strokeWidth={1.5} />
                  )}
                  {item.kind === "import" && (
                    <GitBranch className="h-3.5 w-3.5 text-blue-300" strokeWidth={1.5} />
                  )}
                  {item.kind === "product" && (
                    <Layers className="h-3.5 w-3.5 text-pink-300" strokeWidth={1.5} />
                  )}
                  <span className="max-w-[200px] truncate">{item.label}</span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(item.id)}
                    aria-label={`Remove ${item.label}`}
                    className="flex h-4 w-4 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={1.75} />
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Textarea */}
        <div className="relative px-4 pt-3.5 pb-1.5">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={PROMPT_PLACEHOLDERS[placeholderIndex]}
            aria-label="Ask Deducia prompt"
            className="min-h-[38px] max-h-[180px] w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-white placeholder:text-zinc-400 focus:outline-none"
          />
        </div>

        {/* Slim Bottom Control Row */}
        <div className="flex items-center justify-between px-3 pb-3 pt-1">
          {/* Left `+` Popover Menu Trigger (toggles to `×` when open) */}
          <div className="relative">
            <button
              type="button"
              onClick={handleTogglePlusMenu}
              aria-label={showPlusMenu ? "Close context menu" : "Open context menu"}
              aria-expanded={showPlusMenu}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                showPlusMenu
                  ? "bg-white/[0.14] text-white"
                  : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              {showPlusMenu ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Plus className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            {/* Frosted Glass `+` Popover Menu Directly Below `+` */}
            <AnimatePresence>
              {showPlusMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                  className="absolute left-0 top-10 z-40 w-[290px] rounded-2xl border border-white/10 bg-[#161619]/95 p-2 shadow-2xl backdrop-blur-2xl sm:w-[312px]"
                >
                  {popoverView === "menu" && (
                    <>
                      {/* Search Input at Top */}
                      <label className="relative mb-2 flex items-center">
                        <Search
                          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400"
                          strokeWidth={1.5}
                        />
                        <input
                          type="search"
                          value={menuSearch}
                          onChange={(e) => setMenuSearch(e.target.value)}
                          placeholder="Search..."
                          aria-label="Search context actions"
                          autoFocus
                          className="h-8 w-full rounded-xl border border-white/[0.08] bg-black/45 pl-8 pr-2.5 text-[12px] text-white placeholder:text-zinc-500 focus:border-white/20 focus:outline-none"
                        />
                      </label>

                      <div className="space-y-1">
                        {filteredActions.map((action) => {
                          if (action.id === "import") {
                            return (
                              <button
                                key={action.id}
                                type="button"
                                onClick={() => setPopoverView("import")}
                                className="flex h-8 w-full items-center justify-between rounded-xl px-2.5 text-left text-[12px] font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
                              >
                                <span className="flex items-center gap-2.5">
                                  <GitBranch
                                    className="h-3.5 w-3.5 text-blue-300"
                                    strokeWidth={1.5}
                                  />
                                  <span>{action.title}</span>
                                </span>
                                <ChevronRight
                                  className="h-3.5 w-3.5 text-zinc-500"
                                  strokeWidth={1.5}
                                />
                              </button>
                            );
                          }
                          if (action.id === "upload") {
                            return (
                              <button
                                key={action.id}
                                type="button"
                                onClick={handleTriggerFileUpload}
                                className="flex h-8 w-full items-center justify-between rounded-xl px-2.5 text-left text-[12px] font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
                              >
                                <span className="flex items-center gap-2.5">
                                  <Upload
                                    className="h-3.5 w-3.5 text-zinc-300"
                                    strokeWidth={1.5}
                                  />
                                  <span>{action.title}</span>
                                </span>
                              </button>
                            );
                          }
                          return (
                            <button
                              key={action.id}
                              type="button"
                              onClick={() => setPopoverView("product")}
                              className="flex h-8 w-full items-center justify-between rounded-xl px-2.5 text-left text-[12px] font-medium text-zinc-200 transition hover:bg-white/[0.08] hover:text-white"
                            >
                              <span className="flex items-center gap-2.5">
                                <Layers
                                  className="h-3.5 w-3.5 text-pink-300"
                                  strokeWidth={1.5}
                                />
                                <span>{action.title}</span>
                              </span>
                              <ChevronRight
                                className="h-3.5 w-3.5 text-zinc-500"
                                strokeWidth={1.5}
                              />
                            </button>
                          );
                        })}

                        {normalizedMenuSearch.length > 0 &&
                          filteredProductBlueprints.length > 0 && (
                            <div className="mt-2 border-t border-white/[0.07] pt-1.5">
                              <div className="px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-wider text-zinc-500">
                                Product Blueprints
                              </div>
                              {filteredProductBlueprints.map((bp) => (
                                <button
                                  key={bp.id}
                                  type="button"
                                  onClick={() => handleAddProductContext(bp.label)}
                                  className="flex h-8 w-full items-center justify-between rounded-xl px-2.5 text-left text-[12px] text-zinc-300 transition hover:bg-white/[0.08] hover:text-white"
                                >
                                  <span>{bp.label}</span>
                                  <span className="text-[10.5px] text-zinc-500">
                                    Attach
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}

                        {filteredActions.length === 0 &&
                          filteredProductBlueprints.length === 0 && (
                            <div className="px-2.5 py-4 text-center text-[11.5px] text-zinc-500">
                              No matching options
                            </div>
                          )}
                      </div>
                    </>
                  )}

                  {popoverView === "import" && (
                    <div className="p-1">
                      <button
                        type="button"
                        onClick={() => setPopoverView("menu")}
                        className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-400 transition hover:text-white"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Import project to Deducia</span>
                      </button>
                      <form onSubmit={handleAddImportContext} className="space-y-2">
                        <input
                          type="url"
                          required
                          value={importInput}
                          onChange={(e) => setImportInput(e.target.value)}
                          placeholder="https://github.com/user/repo or site URL"
                          autoFocus
                          className="h-8 w-full rounded-xl border border-white/[0.1] bg-black/55 px-2.5 text-[12px] text-white placeholder:text-zinc-500 focus:border-blue-400/50 focus:outline-none"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="submit"
                            className="h-7 flex-1 rounded-lg bg-gradient-to-r from-[#3B82F6] to-[#EC4899] px-3 text-[11.5px] font-semibold text-white transition hover:brightness-110"
                          >
                            Attach URL
                          </button>
                          <button
                            type="button"
                            onClick={handleTriggerFileUpload}
                            title="Upload archive (.zip)"
                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.05] px-2.5 text-[11px] text-zinc-300 transition hover:bg-white/[0.1] hover:text-white"
                          >
                            <FolderArchive className="h-3 w-3" strokeWidth={1.5} />
                            <span>Archive</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {popoverView === "product" && (
                    <div className="p-1">
                      <button
                        type="button"
                        onClick={() => setPopoverView("menu")}
                        className="mb-2 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-400 transition hover:text-white"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Add product context</span>
                      </button>
                      <div className="space-y-1">
                        {PRODUCT_CONTEXT_BLUEPRINTS.map((bp) => (
                          <button
                            key={bp.id}
                            type="button"
                            onClick={() => handleAddProductContext(bp.label)}
                            className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.08]"
                          >
                            <div>
                              <div className="text-[12px] font-medium text-white">
                                {bp.label}
                              </div>
                              <div className="text-[10.5px] text-zinc-400">
                                {bp.hint}
                              </div>
                            </div>
                            <Plus
                              className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                              strokeWidth={1.5}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Controls: Agent Selector, Language Pill, Voice Mic, Submit */}
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowModes((prev) => !prev);
                  setShowPlusMenu(false);
                  setShowVoiceLangMenu(false);
                }}
                className="flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium text-blue-300 transition hover:bg-white/[0.07]"
              >
                <span>{selectedMode}</span>
                <ChevronDown className="h-3 w-3 opacity-80" strokeWidth={1.5} />
              </button>

              <AnimatePresence>
                {showModes && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    className="absolute bottom-9 right-0 z-30 w-32 rounded-xl border border-white/[0.12] bg-[#0B0B0E]/95 p-1 shadow-2xl backdrop-blur-2xl"
                  >
                    {AGENT_MODES.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setSelectedMode(mode);
                          setShowModes(false);
                        }}
                        className={`flex h-7 w-full items-center rounded-lg px-2.5 text-left text-[12px] transition ${
                          selectedMode === mode
                            ? "bg-blue-500/20 text-blue-200"
                            : "text-zinc-300 hover:bg-white/[0.07]"
                        }`}
                      >
                        <span>{mode}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Multilingual Voice Language Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowVoiceLangMenu((prev) => !prev);
                  setShowPlusMenu(false);
                  setShowModes(false);
                }}
                aria-label="Select voice input language"
                title="Voice language (Auto / EN / हिंदी / Any)"
                className={`flex h-7 items-center gap-1 rounded-full border px-2 text-[11px] font-medium transition ${
                  isListening || selectedLang.id !== "auto"
                    ? "border-[#EC4899]/35 bg-[#EC4899]/15 text-pink-200"
                    : "border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                <Globe className="h-3 w-3" strokeWidth={1.5} />
                <span>{selectedLang.shortLabel}</span>
              </button>

              <AnimatePresence>
                {showVoiceLangMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 300, damping: 26 }}
                    className="absolute bottom-9 right-0 z-30 max-h-56 w-48 overflow-y-auto rounded-xl border border-white/[0.12] bg-[#0B0B0E]/95 p-1 shadow-2xl backdrop-blur-2xl"
                  >
                    <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                      Voice Language
                    </div>
                    {VOICE_LANGUAGES.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleLanguageSelect(opt)}
                        className={`flex h-7 w-full items-center justify-between rounded-lg px-2.5 text-left text-[11.5px] transition ${
                          selectedLang.id === opt.id
                            ? "bg-gradient-to-r from-[#3B82F6]/20 to-[#EC4899]/20 text-white"
                            : "text-zinc-300 hover:bg-white/[0.07]"
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="font-mono text-[10px] text-zinc-400">
                          {opt.shortLabel}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Voice Microphone Button */}
            <div className="relative flex items-center justify-center">
              {isListening && (
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.75, 0.15, 0.75] }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-[#3B82F6] to-[#EC4899] blur-[2px]"
                />
              )}
              <button
                type="button"
                onClick={handleToggleMic}
                aria-label={
                  isListening ? "Stop voice input" : "Start multilingual voice input"
                }
                aria-pressed={isListening}
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition ${
                  isListening
                    ? "bg-gradient-to-tr from-[#3B82F6] to-[#EC4899] text-white shadow-[0_0_18px_rgba(236,72,153,0.5)]"
                    : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                <Mic className="h-[15px] w-[15px]" strokeWidth={1.5} />
              </button>
            </div>

            {/* Submit Arrow Button */}
            <button
              type="button"
              disabled={creatingStudio}
              onClick={handleSubmit}
              aria-label="Submit prompt"
              className={`ml-0.5 flex h-7 w-7 items-center justify-center rounded-full transition-all disabled:opacity-60 ${
                value.trim().length > 0 || attachments.length > 0
                  ? "bg-gradient-to-tr from-[#3B82F6] to-[#EC4899] text-white shadow-[0_0_20px_rgba(236,72,153,0.45)] hover:brightness-110"
                  : "border border-white/[0.1] bg-white/[0.08] text-zinc-200 hover:border-white/25 hover:bg-gradient-to-tr hover:from-[#3B82F6] hover:to-[#EC4899] hover:text-white"
              }`}
            >
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Three Readymade Starter Pills Directly Below the Prompt Box */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 28,
          delay: 0.08,
        }}
        className="relative z-10 mt-3.5 flex flex-wrap items-center justify-center gap-2"
      >
        {STARTER_PILLS.map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => handleStarterPillClick(pill.prefix)}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.12] bg-[#0B0B0E]/65 px-3.5 text-[12px] font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl transition hover:border-white/25 hover:bg-[#141418]/85 hover:text-white"
          >
            {renderPillIcon(pill.icon)}
            <span>{pill.label}</span>
          </button>
        ))}
      </motion.div>

      {/* Inline Fallback / Validation Notice */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="relative z-10 mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/[0.12] bg-[#0B0B0E]/92 px-3.5 py-2 text-[11.5px] text-zinc-300 shadow-xl backdrop-blur-xl"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 font-medium text-pink-300 hover:text-pink-200"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
