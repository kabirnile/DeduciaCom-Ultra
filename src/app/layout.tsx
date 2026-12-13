import type { Metadata } from "next";
import {
  Instrument_Sans,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Deducia — Autonomous Software Infrastructure",
  description:
    "Deducia, Inc. — Autonomous AI software platform, desktop applications, and enterprise cloud infrastructure.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/deducia-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="bg-[#000000] font-sans text-[13px] tracking-[-0.01em] text-white antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
