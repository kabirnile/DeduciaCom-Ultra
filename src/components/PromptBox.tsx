"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronDown, Mic, Plus, Sparkles } from "lucide-react";
import { PROMPT_PLACEHOLDERS, QUICK_PROMPT_TEMPLATES } from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";

const AGENT_MODES = ["Agent", "Architect", "Builder", "Deploy"] as const;

export function PromptBox() {
  const { openLoginModal, setPendingPrompt } = useAuthModal();
  const [value, setValue] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [selectedMode, setSelectedMode] = useState<(typeof AGENT_MODES)[number]>("Agent");
  const [showTemplates, setShowTemplates] = useState(false);
  const [showModes, setShowModes] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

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
        setShowTemplates(false);
        setShowModes(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const resizeTextarea = (element: HTMLTextAreaElement | null) => {
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 180)}px`;
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value;
    setValue(next);
    setPendingPrompt(next);
    resizeTextarea(event.target);
  };

  const handleSubmit = () => {
    const finalPrompt = value.trim();
    setPendingPrompt(finalPrompt);
    setShowTemplates(false);
    setShowModes(false);
    openLoginModal(finalPrompt);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  const applyTemplate = (promptText: string) => {
    setValue(promptText);
    setPendingPrompt(promptText);
    setShowTemplates(false);
    window.requestAnimationFrame(() => {
      resizeTextarea(textareaRef.current);
      textareaRef.current?.focus();
    });
  };

  const handleMicClick = () => {
    setMicActive((prev) => !prev);
    if (!value.trim()) {
      const sample = "Build an open-source workspace on Deducia with live auth";
      setValue(sample);
      setPendingPrompt(sample);
      window.requestAnimationFrame(() => resizeTextarea(textareaRef.current));
    }
    textareaRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-[680px]">
      <div className="rounded-[24px] border border-white/[0.11] bg-[#1A1A1D]/95 shadow-[0_24px_65px_rgba(0,0,0,0.52)] backdrop-blur-xl transition-colors focus-within:border-white/20">
        {/* Input Textarea */}
        <div className="relative px-5 pt-4 pb-2">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={PROMPT_PLACEHOLDERS[placeholderIndex]}
            aria-label="Ask Deducia prompt"
            className="min-h-[40px] max-h-[180px] w-full resize-none bg-transparent text-[15.5px] leading-relaxed text-white placeholder:text-zinc-400 focus:outline-none"
          />
        </div>

        {/* Bottom Control Row */}
        <div className="flex items-center justify-between px-4 pb-3.5 pt-1">
          {/* Left Quick-Template Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowTemplates((prev) => !prev);
                setShowModes(false);
              }}
              aria-label="Quick prompt templates"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/[0.08] hover:text-white"
            >
              <Plus className="h-[18px] w-[18px]" />
            </button>

            {showTemplates && (
              <div className="absolute bottom-11 left-0 z-30 w-72 rounded-2xl border border-white/10 bg-[#18181B]/95 p-2 shadow-2xl backdrop-blur-xl">
                <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Quick Starters
                </div>
                <div className="space-y-1">
                  {QUICK_PROMPT_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => applyTemplate(tpl.prompt)}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-zinc-200 transition hover:bg-white/[0.08]"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                      <span className="truncate">{tpl.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Controls: Agent Selector, Mic, Submit */}
          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowModes((prev) => !prev);
                  setShowTemplates(false);
                }}
                className="flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium text-[#86EFAC] transition hover:bg-white/[0.07]"
              >
                <span>{selectedMode}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </button>

              {showModes && (
                <div className="absolute bottom-10 right-0 z-30 w-36 rounded-xl border border-white/10 bg-[#18181B]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                  {AGENT_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setSelectedMode(mode);
                        setShowModes(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        selectedMode === mode
                          ? "bg-[#4ADE80]/15 text-[#86EFAC]"
                          : "text-zinc-300 hover:bg-white/[0.07]"
                      }`}
                    >
                      <span>{mode}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleMicClick}
              aria-label="Voice prompt input"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
                micActive
                  ? "bg-[#4ADE80]/20 text-[#86EFAC]"
                  : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <Mic className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              aria-label="Submit prompt"
              className={`ml-0.5 flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                value.trim().length > 0
                  ? "bg-[#4ADE80] text-[#09120C] shadow-[0_0_20px_rgba(74,222,128,0.55)] hover:bg-[#86EFAC]"
                  : "bg-[#2C2C31] text-zinc-200 shadow-[0_0_14px_rgba(74,222,128,0.22)] hover:bg-[#4ADE80] hover:text-[#09120C]"
              }`}
            >
              <ArrowUp className="h-4 w-4 stroke-[2.25]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
