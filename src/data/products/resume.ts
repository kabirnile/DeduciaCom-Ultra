import type { ProductDefinition } from "../types";

export const resumeProduct: ProductDefinition = {
  slug: "resume",
  title: "Resume Builder",
  subtitle: "AI-assisted ATS resume scoring & live portfolio export",
  category: "Templates",
  group: "AI & Productivity",
  tags: ["ATS Scoring", "AI Writing", "PDF Export", "Portfolios"],
  previewImage: "/products/resume/preview.svg",
  heroHeadline: "Precision ATS Resumes & Developer Portfolios.",
  heroDescription:
    "Craft clean, recruiter-ready resumes tailored to any role description with real-time ATS keyword scoring, metric enhancement, and crisp PDF export.",
  defaultPrompt:
    "Build an AI-assisted ATS Resume Builder with instant PDF and portfolio export",
  launchButtonLabel: "Launch Resume Builder",
  features: [
    {
      title: "Real-Time ATS Alignment",
      description:
        "Compare your experience bullets against target job descriptions to surface missing skills and impact metrics.",
    },
    {
      title: "Live Split-Pane Editor",
      description:
        "Edit structured sections on the left while previewing pixel-perfect typography on the right in real time.",
    },
    {
      title: "One-Click PDF & Web Profile",
      description:
        "Export clean single-column or executive PDFs alongside an instant shareable portfolio URL.",
    },
  ],
  modules: [
    {
      name: "ATS Match Analyzer",
      summary: "Keyword gap detection, clarity scoring, and bullet quantification.",
      tags: ["ATS Score", "Keywords", "AI Polish"],
    },
    {
      name: "Editorial Print Templates",
      summary: "Clean typography presets engineered for human and parser legibility.",
      tags: ["Print CSS", "Typography", "LaTeX-Grade"],
    },
    {
      name: "Instant Portfolio Publishing",
      summary: "Publish a synchronized dark-mode web resume with project cards.",
      tags: ["Custom URL", "PDF", "JSON Resume"],
    },
  ],
  architectureHighlights: [
    "Zero messy Word formatting—structured JSON Resume data model",
    "Deterministic headless PDF rendering with selectable text",
    "Multi-version tailoring per target company or role",
  ],
};
