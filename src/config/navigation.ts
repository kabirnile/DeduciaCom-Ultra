export type SidebarIconName =
  | "home"
  | "layers"
  | "package"
  | "credit-card"
  | "mail"
  | "file";

export type ServiceCategory =
  | "All"
  | "Desktop & AI Apps"
  | "Cloud Platforms"
  | "Enterprise Solutions";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: SidebarIconName;
}

export interface ServiceItem {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: Exclude<ServiceCategory, "All">;
  href: string;
  external?: boolean;
  storeUrl?: string;
  storeLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  highlights: string[];
  badge: string;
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
  contactEmail: "kabirnile@gmail.com",
  appUrl: "https://deducia.com",
  studioUrl: "/studio",
  logoPath: "/deducia-logo.png",
  faviconPath: "/favicon.png",
} as const;

export const SIDEBAR_TOP_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "/", icon: "home" },
  { id: "services", label: "Services", href: "/services", icon: "layers" },
  { id: "product", label: "Product", href: "/product", icon: "package" },
  { id: "plans", label: "Plans", href: "/plans", icon: "credit-card" },
];

export const SIDEBAR_BOTTOM_ITEMS: NavItem[] = [
  { id: "contact", label: "Contact", href: "/contact", icon: "mail" },
  { id: "policies", label: "Policies", href: "/terms", icon: "file" },
];

export const MICROSOFT_STORE_PRODUCTS = [
  {
    name: "Deducia AI",
    url: "https://apps.microsoft.com/detail/9mvzzmk8xm7m",
  },
  {
    name: "DED Studio",
    url: "https://apps.microsoft.com/detail/9p8v09h9g2sj",
  },
  {
    name: "Agent DED",
    url: "https://apps.microsoft.com/search/publisher?name=Deducia%2C+Inc.",
  },
] as const;

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "All",
  "Desktop & AI Apps",
  "Cloud Platforms",
  "Enterprise Solutions",
];

export const DEDUCIA_SERVICES: ServiceItem[] = [
  {
    slug: "deducia-ai",
    name: "Deducia AI",
    tagline: "Local-first & cloud AI assistant desktop application",
    description:
      "Native Windows desktop intelligence uniting local execution, workspace synthesis, and encrypted cloud continuity.",
    category: "Desktop & AI Apps",
    href: "/projects/deducia-ai",
    storeUrl: "https://apps.microsoft.com/detail/9mvzzmk8xm7m",
    storeLabel: "Microsoft Store",
    highlights: [
      "Low-latency native desktop workspace with local-first memory",
      "Direct handoff to Deducia Studio at deducia.com/studio",
      "Unified multi-model reasoning with strict privacy isolation",
    ],
    badge: "Desktop App",
  },
  {
    slug: "ded-studio",
    name: "DED Studio",
    tagline: "Professional screen recording & studio suite",
    description:
      "Ultra-smooth studio capture, cursor motion polishing, and lossless production export built for makers and engineering teams.",
    category: "Desktop & AI Apps",
    href: "https://deadstudio.deducia.com",
    external: true,
    storeUrl: "https://apps.microsoft.com/detail/9p8v09h9g2sj",
    storeLabel: "Microsoft Store",
    secondaryUrl: "https://deadstudio.deducia.com",
    secondaryLabel: "deadstudio.deducia.com",
    highlights: [
      "Hardware-accelerated 60fps capture with cinematic zoom motion",
      "Minimalist dark glass editor engineered for crisp product demos",
      "Available via web studio and official Microsoft Store package",
    ],
    badge: "Studio Suite",
  },
  {
    slug: "agent-ded",
    name: "Agent DED",
    tagline: "Autonomous AI coding & orchestration agent",
    description:
      "Task-driven autonomous engineering runtime that plans, edits, builds, and verifies multi-file software repositories.",
    category: "Desktop & AI Apps",
    href: "/projects/agent-ded",
    storeUrl: "https://apps.microsoft.com/search/publisher?name=Deducia%2C+Inc.",
    storeLabel: "Microsoft Store",
    highlights: [
      "Deterministic multi-step build, lint, and verification workflows",
      "Zero-drift sandbox execution with structured artifact checkpoints",
      "Published officially by Deducia, Inc. on Microsoft Store",
    ],
    badge: "Autonomous Agent",
  },
  {
    slug: "ecommerce",
    name: "Deducia E-Commerce",
    tagline: "Composable enterprise headless commerce platform",
    description:
      "Modular storefronts, native multi-region currencies & tax rules, multi-warehouse OMS, and B2B procurement workflows.",
    category: "Enterprise Solutions",
    href: "/product/ecommerce",
    highlights: [
      "Headless Next.js storefront with live multi-region price lists",
      "ACID saga order workflows across inventory & payment gateways",
      "Native B2B company hierarchies, spending limits, and RFQ",
    ],
    badge: "Enterprise",
  },
  {
    slug: "treemy",
    name: "Treemy",
    tagline: "Decentralized social & community workspace",
    description:
      "Open community publishing and federated creator networks designed around portable identity and noise-free conversations.",
    category: "Cloud Platforms",
    href: "https://treemy.online",
    external: true,
    secondaryUrl: "https://treemy.online",
    secondaryLabel: "treemy.online",
    highlights: [
      "Real-time community spaces with portable social graphs",
      "Zero ad-tracker architecture with creator-owned moderation",
      "Instant deployment for collectives, campuses, and dev teams",
    ],
    badge: "Cloud Platform",
  },
  {
    slug: "jobx",
    name: "JobX",
    tagline: "AI-powered career & hiring platform",
    description:
      "Transparent technical matching connecting builders and engineering teams through verified work portfolios and smart screening.",
    category: "Cloud Platforms",
    href: "https://jobx.space",
    external: true,
    secondaryUrl: "https://jobx.space",
    secondaryLabel: "jobx.space",
    highlights: [
      "Semantic skill matching paired with verified repository proof",
      "Streamlined candidate pipelines for fast-moving startups",
      "Direct founder and hiring-manager collaboration loops",
    ],
    badge: "Career Network",
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return DEDUCIA_SERVICES.find((item) => item.slug === slug);
}

export const PROMPT_PLACEHOLDERS = [
  "Ask Deducia to build a full-stack application...",
  "Attach an image, document, or import a project URL...",
  "Turn a rough product idea into production software...",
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
