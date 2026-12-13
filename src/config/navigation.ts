export type SidebarIconName = "home" | "store" | "mail" | "file";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: SidebarIconName;
  badge?: string;
}

export interface VoiceLanguageOption {
  id: string;
  shortLabel: string;
  label: string;
  bcp47: string;
}

export const BRAND_CONFIG = {
  name: "Deducia",
  domain: "Deducia.com",
  company: "Deducia, Inc.",
  appUrl: "https://app.deducia.com",
  logoPath: "/deducia-logo.png",
  faviconPath: "/favicon.png",
} as const;

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "/", icon: "home" },
];

/**
 * Modular Products Category list — append future Deducia product categories here
 * without modifying the homepage or AppShell.
 */
export const PRODUCT_CATEGORIES: NavItem[] = [
  {
    id: "ecommerce",
    label: "E-Commerce",
    href: "/ecommerce",
    icon: "store",
    badge: "New",
  },
];

export const FOOTER_NAV_ITEMS: NavItem[] = [
  { id: "contact", label: "Contact", href: "/contact", icon: "mail" },
  { id: "policies", label: "Policies", href: "/terms", icon: "file" },
];

export const PROMPT_PLACEHOLDERS = [
  "Ask Deducia to build a full-stack application...",
  "Launch an enterprise E-Commerce platform with multi-region carts...",
  "Turn a rough product idea into production software...",
];

export const QUICK_PROMPT_TEMPLATES = [
  {
    label: "Enterprise E-Commerce Store",
    prompt:
      "Build an enterprise E-Commerce platform with multi-region currencies, smart cart workflows, and B2B approval flows.",
  },
  {
    label: "Headless Storefront + Checkout",
    prompt:
      "Generate a high-conversion headless storefront with region-aware pricing, tax calculation, and Stripe checkout.",
  },
  {
    label: "B2B Wholesale Portal",
    prompt:
      "Create a B2B corporate ordering portal with company spending limits, custom catalogs, and Request-for-Quote workflows.",
  },
  {
    label: "Omnichannel Order Engine",
    prompt:
      "Architect a multi-warehouse order management system with live inventory reservations and returns automation.",
  },
];

export const VOICE_LANGUAGES: VoiceLanguageOption[] = [
  { id: "auto", shortLabel: "Auto", label: "Auto (Device Language)", bcp47: "" },
  { id: "en", shortLabel: "EN", label: "English", bcp47: "en-US" },
  { id: "hi", shortLabel: "हिंदी", label: "Hindi (हिंदी)", bcp47: "hi-IN" },
  { id: "es", shortLabel: "ES", label: "Español", bcp47: "es-ES" },
  { id: "fr", shortLabel: "FR", label: "Français", bcp47: "fr-FR" },
  { id: "de", shortLabel: "DE", label: "Deutsch", bcp47: "de-DE" },
  { id: "ja", shortLabel: "日本語", label: "Japanese (日本語)", bcp47: "ja-JP" },
  { id: "ar", shortLabel: "AR", label: "Arabic (العربية)", bcp47: "ar-SA" },
  { id: "zh", shortLabel: "中文", label: "Chinese (中文)", bcp47: "zh-CN" },
  { id: "pt", shortLabel: "PT", label: "Português", bcp47: "pt-BR" },
];
