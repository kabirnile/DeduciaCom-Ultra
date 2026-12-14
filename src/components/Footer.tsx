"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Mail } from "lucide-react";
import {
  BRAND_CONFIG,
  MICROSOFT_STORE_PRODUCTS,
  SIDEBAR_BOTTOM_ITEMS,
  SIDEBAR_TOP_ITEMS,
} from "@/config/navigation";
import { useAuthModal } from "@/context/AuthModalContext";

export function Footer() {
  const router = useRouter();
  const { openLoginModal, sessionUser } = useAuthModal();
  const navLinks = [...SIDEBAR_TOP_ITEMS, ...SIDEBAR_BOTTOM_ITEMS];

  return (
    <footer className="mt-14 border-t border-white/[0.08] bg-[#000000]/80 px-5 py-10 sm:px-8">
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 gap-8 md:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-3 md:col-span-5">
          <div className="flex items-center gap-2">
            <Image
              src={BRAND_CONFIG.logoPath}
              alt="Deducia logo"
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
            <span className="font-heading text-[13.5px] font-semibold text-white">
              {BRAND_CONFIG.company}
            </span>
          </div>
          <p className="max-w-sm text-[12px] leading-relaxed text-zinc-400">
            Autonomous software infrastructure, desktop intelligence, and
            composable enterprise cloud platforms engineered in pure clarity.
          </p>
          <button
            type="button"
            onClick={() => {
              if (sessionUser) {
                router.push("/studio");
              } else {
                openLoginModal(undefined, "/studio");
              }
            }}
            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[11.5px] font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
          >
            <Image
              src={BRAND_CONFIG.logoPath}
              alt="Deducia emblem"
              width={14}
              height={14}
              className="h-3.5 w-3.5 object-contain"
            />
            <span>Made with Deducia</span>
          </button>
        </div>

        {/* Navigation Links */}
        <div className="space-y-2.5 md:col-span-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Navigation
          </div>
          <ul className="space-y-1.5">
            {navLinks.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="text-[12px] text-zinc-400 transition hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Official Microsoft Store Products */}
        <div className="space-y-2.5 md:col-span-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Microsoft Store
          </div>
          <ul className="space-y-1.5">
            {MICROSOFT_STORE_PRODUCTS.map((prod) => (
              <li key={prod.name}>
                <a
                  href={prod.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] text-zinc-400 transition hover:text-white"
                >
                  <span>{prod.name}</span>
                  <ArrowUpRight className="h-3 w-3 text-zinc-500" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Direct Contact */}
        <div className="space-y-2.5 md:col-span-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Direct Contact
          </div>
          <a
            href={`mailto:${BRAND_CONFIG.contactEmail}`}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-300 transition hover:text-white"
          >
            <Mail className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.5} />
            <span>{BRAND_CONFIG.contactEmail}</span>
          </a>
          <p className="text-[11px] text-zinc-500">
            &copy; {new Date().getFullYear()} {BRAND_CONFIG.company}
          </p>
        </div>
      </div>
    </footer>
  );
}
