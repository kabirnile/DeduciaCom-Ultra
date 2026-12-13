export type NavIconName =
  | "home"
  | "boxes"
  | "code"
  | "layout"
  | "sparkles"
  | "mail"
  | "shield"
  | "file";

export type ShowcaseCategory =
  | "Deducia Products"
  | "Open Source"
  | "Benefits"
  | "Deducia Templates";

export type ThumbnailVariant =
  | "deducia-ai"
  | "agent-ded"
  | "ded-studio"
  | "treemy"
  | "jobx"
  | "cloud-templates"
  | "deducia-gateway"
  | "deducia-os"
  | "zero-lockin";

export interface PrimaryNavItem {
  id: string;
  label: string;
  href: string;
  icon: NavIconName;
}

export interface ProjectItem {
  slug: string;
  name: string;
  showcaseTitle?: string;
  badge: string;
  href: string;
  shortDescription: string;
  longDescription: string;
  category: ShowcaseCategory;
  categories: ShowcaseCategory[];
  isPrimarySidebar: boolean;
  featuredShowcase: boolean;
  license: string;
  version: string;
  repoUrl: string;
  stack: string[];
  highlights: string[];
  thumbnail: ThumbnailVariant;
}

export interface LegalNavItem {
  id: string;
  label: string;
  href: string;
  icon: NavIconName;
}

export const BRAND_CONFIG = {
  name: "Deducia",
  domain: "Deducia.com",
  company: "Deducia, Inc.",
  appUrl: "https://app.deducia.com",
  logoPath: "/deducia-logo.png",
  faviconPath: "/favicon.png",
} as const;

export const PRIMARY_NAV_ITEMS: PrimaryNavItem[] = [
  { id: "home", label: "Home", href: "/", icon: "home" },
  { id: "products", label: "Products", href: "/products", icon: "boxes" },
  { id: "open-source", label: "Open-Source Index", href: "/open-source", icon: "code" },
  { id: "templates", label: "Templates", href: "/templates", icon: "layout" },
  { id: "benefits", label: "Benefits", href: "/benefits", icon: "sparkles" },
];

/**
 * Add new Deducia products or open-source projects here.
 * Both the hover-expandable sidebar and `/projects/[slug]` read directly from this list.
 */
export const INDEXED_PROJECTS: ProjectItem[] = [
  {
    slug: "deducia-ai",
    name: "Deducia AI",
    showcaseTitle: "Deducia AI",
    badge: "DA",
    href: "/projects/deducia-ai",
    shortDescription: "Neural full-stack builder for production apps",
    longDescription:
      "Deducia AI turns natural-language product specifications into modular, audit-ready full-stack codebases with live preview, schema synthesis, and instant self-hostable deployment.",
    category: "Deducia Products",
    categories: ["Deducia Products"],
    isPrimarySidebar: true,
    featuredShowcase: true,
    license: "Apache-2.0",
    version: "v2.4.0",
    repoUrl: "https://github.com/kabirnile",
    stack: ["Next.js", "TypeScript", "Postgres", "LLM Router"],
    highlights: [
      "Deterministic multi-file architecture generation with zero lock-in",
      "Built-in Supabase OAuth, API routes, and edge-ready bundling",
      "Real-time visual diffing and modular component extraction",
    ],
    thumbnail: "deducia-ai",
  },
  {
    slug: "agent-ded",
    name: "Agent DED",
    showcaseTitle: "Agent DED",
    badge: "AD",
    href: "/projects/agent-ded",
    shortDescription: "Autonomous multi-step engineering agent runtime",
    longDescription:
      "Agent DED orchestrates code generation, dependency verification, test execution, and repository shipping inside isolated sandboxes with full tool observability.",
    category: "Deducia Products",
    categories: ["Deducia Products", "Open Source"],
    isPrimarySidebar: true,
    featuredShowcase: true,
    license: "MIT",
    version: "v1.9.2",
    repoUrl: "https://github.com/kabirnile",
    stack: ["TypeScript", "Node.js", "Docker", "MCP"],
    highlights: [
      "Parallel task graph scheduling across build, lint, and verify stages",
      "Pluggable tool adapters for Git, Docker, and cloud registries",
      "Deterministic rollback checkpoints on every workspace mutation",
    ],
    thumbnail: "agent-ded",
  },
  {
    slug: "ded-studio",
    name: "DED Studio",
    showcaseTitle: "DED Studio",
    badge: "DS",
    href: "/projects/ded-studio",
    shortDescription: "Visual interface canvas & component inspector",
    longDescription:
      "DED Studio pairs an interactive visual canvas with clean React and Tailwind source output so designers and engineers iterate on the same live artifacts.",
    category: "Deducia Products",
    categories: ["Deducia Products", "Deducia Templates"],
    isPrimarySidebar: true,
    featuredShowcase: true,
    license: "Apache-2.0",
    version: "v1.6.0",
    repoUrl: "https://github.com/kabirnile",
    stack: ["React 19", "Tailwind CSS", "Framer Motion", "AST"],
    highlights: [
      "Bi-directional AST sync between visual inspector and TypeScript code",
      "Design-token theme compiler with instant dark & luminous presets",
      "One-click export to standalone Next.js or Vite starter kits",
    ],
    thumbnail: "ded-studio",
  },
  {
    slug: "treemy",
    name: "Treemy",
    showcaseTitle: "Treemy Open Social",
    badge: "TR",
    href: "/projects/treemy",
    shortDescription: "Open-source federated social graph & community hub",
    longDescription:
      "Treemy Open Social gives creator networks, developer collectives, and campuses full ownership over feeds, threads, moderation, and identity without algorithmic surveillance.",
    category: "Open Source",
    categories: ["Open Source"],
    isPrimarySidebar: true,
    featuredShowcase: true,
    license: "AGPL-3.0",
    version: "v3.1.0",
    repoUrl: "https://github.com/kabirnile",
    stack: ["Next.js", "ActivityPub", "PostgreSQL", "Redis"],
    highlights: [
      "Federated identity and portable follower graphs out of the box",
      "Sub-50ms edge timeline caching with zero third-party trackers",
      "Modular plugin hooks for custom community badges and rooms",
    ],
    thumbnail: "treemy",
  },
  {
    slug: "jobx",
    name: "JobX",
    showcaseTitle: "JobX Platform",
    badge: "JX",
    href: "/projects/jobx",
    shortDescription: "Transparent open-source hiring & talent marketplace",
    longDescription:
      "JobX connects builders and engineering teams via verifiable open-source contributions, structured technical challenges, and direct self-hosted hiring pipelines.",
    category: "Open Source",
    categories: ["Open Source", "Deducia Templates"],
    isPrimarySidebar: true,
    featuredShowcase: true,
    license: "MIT",
    version: "v2.0.4",
    repoUrl: "https://github.com/kabirnile",
    stack: ["TypeScript", "Next.js", "Supabase", "pgvector"],
    highlights: [
      "Semantic skill matching powered by open embedding pipelines",
      "Verifiable GitHub & repository portfolio snapshots per candidate",
      "White-label tenant support for niche developer communities",
    ],
    thumbnail: "jobx",
  },
  {
    slug: "cloud-templates",
    name: "Cloud Templates",
    showcaseTitle: "Self-Hosted Cloud Templates",
    badge: "SC",
    href: "/projects/cloud-templates",
    shortDescription: "Production Docker, K8s & Supabase blueprints",
    longDescription:
      "Self-Hosted Cloud Templates provide battle-tested Compose, Terraform, and Kubernetes manifests for running the entire Deducia stack on bare metal or your cloud VPC.",
    category: "Deducia Templates",
    categories: ["Deducia Templates", "Benefits"],
    isPrimarySidebar: false,
    featuredShowcase: true,
    license: "MIT",
    version: "v1.4.8",
    repoUrl: "https://github.com/kabirnile",
    stack: ["Docker", "Kubernetes", "Caddy", "Terraform"],
    highlights: [
      "Zero-config TLS, reverse proxying, and automatic Postgres backups",
      "Single-command deployment to Hetzner, AWS, Fly, or local Linux",
      "Pre-wired observability with OpenTelemetry and Prometheus",
    ],
    thumbnail: "cloud-templates",
  },
  {
    slug: "deducia-gateway",
    name: "Deducia Gateway",
    showcaseTitle: "Deducia Gateway",
    badge: "DG",
    href: "/projects/deducia-gateway",
    shortDescription: "Unified open-source model router & rate limiter",
    longDescription:
      "Deducia Gateway standardizes OpenAI, Anthropic, Gemini, and local vLLM endpoints behind one ultra-low-latency proxy with token accounting and failover.",
    category: "Open Source",
    categories: ["Open Source", "Deducia Products"],
    isPrimarySidebar: false,
    featuredShowcase: false,
    license: "Apache-2.0",
    version: "v1.2.1",
    repoUrl: "https://github.com/kabirnile",
    stack: ["Rust", "TypeScript", "Redis", "OpenAI Spec"],
    highlights: [
      "Automatic multi-provider fallback with sub-5ms proxy overhead",
      "Per-workspace token quotas and streaming response telemetry",
      "Drop-in OpenAI SDK compatibility for local and cloud weights",
    ],
    thumbnail: "deducia-gateway",
  },
  {
    slug: "deducia-os",
    name: "Deducia OS",
    showcaseTitle: "Deducia OS",
    badge: "DO",
    href: "/projects/deducia-os",
    shortDescription: "Zero lock-in workspace environment & local runtime",
    longDescription:
      "Deducia OS brings reproducible container workspaces, portable auth sessions, and encrypted local-first project state so you own every line and deployment.",
    category: "Benefits",
    categories: ["Benefits", "Open Source"],
    isPrimarySidebar: false,
    featuredShowcase: false,
    license: "Apache-2.0",
    version: "v1.1.0",
    repoUrl: "https://github.com/kabirnile",
    stack: ["Linux", "Nix", "WebSockets", "Supabase Auth"],
    highlights: [
      "100% exportable Git repositories with zero proprietary wrappers",
      "Seamless handoff between local development and app.deducia.com",
      "Built-in secrets isolation and strict audit logging",
    ],
    thumbnail: "deducia-os",
  },
];

export const COMPANY_LEGAL_ITEMS: LegalNavItem[] = [
  { id: "contact", label: "Contact", href: "/contact", icon: "mail" },
  { id: "privacy", label: "Privacy Policy", href: "/privacy", icon: "shield" },
  { id: "terms", label: "Terms & Policies", href: "/terms", icon: "file" },
];

export const SHOWCASE_FILTERS: ShowcaseCategory[] = [
  "Deducia Products",
  "Open Source",
  "Benefits",
  "Deducia Templates",
];

export const PROMPT_PLACEHOLDERS = [
  "Ask Deducia to build an open-source app...",
  "Launch a self-hosted workspace on Deducia...",
  "Turn a rough idea into production software...",
];

export const QUICK_PROMPT_TEMPLATES = [
  {
    label: "SaaS Starter + Auth",
    prompt: "Build an open-source SaaS dashboard with Supabase Google/GitHub login and Stripe billing.",
  },
  {
    label: "Agent DED Workflow",
    prompt: "Create an autonomous Agent DED pipeline that reviews PRs and ships release notes.",
  },
  {
    label: "Treemy Community",
    prompt: "Deploy a self-hosted Treemy Open Social instance with custom channels and moderation.",
  },
  {
    label: "JobX Talent Board",
    prompt: "Scaffold a JobX technical hiring board with GitHub portfolio verification.",
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return INDEXED_PROJECTS.find((p) => p.slug === slug);
}
