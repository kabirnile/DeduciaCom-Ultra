"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useAuthModal } from "@/context/AuthModalContext";

interface LaunchWorkspaceButtonProps {
  label?: string;
  prompt?: string;
}

export function LaunchWorkspaceButton({
  label = "Open in Deducia",
  prompt,
}: LaunchWorkspaceButtonProps) {
  const { openLoginModal } = useAuthModal();

  return (
    <button
      type="button"
      onClick={() => openLoginModal(prompt)}
      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] via-[#86EFAC] to-[#4ADE80] px-5 py-2.5 text-sm font-semibold text-[#0A110B] shadow-[0_0_24px_rgba(74,222,128,0.28)] transition hover:brightness-105"
    >
      <span>{label}</span>
      <ArrowUpRight className="h-4 w-4 stroke-[2.25]" />
    </button>
  );
}
