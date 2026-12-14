import type { ProductDefinition } from "../types";

export const crmProduct: ProductDefinition = {
  slug: "crm",
  title: "CRM Suite",
  subtitle: "Enterprise customer pipelines, deal velocity & account timelines",
  category: "Products",
  group: "Commerce & Ops",
  tags: ["Sales Ops", "Pipelines", "Accounts", "Forecasting"],
  previewImage: "/products/crm/preview.svg",
  heroHeadline: "High-Velocity Enterprise CRM Without Clutter.",
  heroDescription:
    "Unify leads, multi-stage Kanban pipelines, revenue forecasting, and live customer activity feeds in a fast dark-glass workspace built for modern revenue teams.",
  defaultPrompt:
    "Build an enterprise CRM platform with deal pipelines and team analytics",
  launchButtonLabel: "Launch CRM Suite",
  features: [
    {
      title: "Multi-Stage Deal Pipelines",
      description:
        "Drag-and-drop Kanban stages with weighted ARR forecasting, win-probability tracking, and automated SLA alerts.",
    },
    {
      title: "Unified Account Timelines",
      description:
        "Consolidate stakeholder notes, emails, contracts, and product usage signals on every company profile.",
    },
    {
      title: "Custom Objects & Permissions",
      description:
        "Model partner channels, onboarding milestones, and regional territory access cleanly with zero rigid schema limits.",
    },
  ],
  modules: [
    {
      name: "Pipeline & Deal Engine",
      summary: "Real-time ARR rollups, stage conversion metrics, and deal alerts.",
      tags: ["Kanban", "ARR Rollup", "Forecasting"],
    },
    {
      name: "Contact & Company Graph",
      summary: "Deduplicated org hierarchies with domain enrichment and notes.",
      tags: ["Contacts", "Orgs", "Activity Feed"],
    },
    {
      name: "Automation Workflows",
      summary: "Trigger Slack alerts, webhooks, and follow-up tasks on stage change.",
      tags: ["Webhooks", "Tasks", "Routing"],
    },
  ],
  architectureHighlights: [
    "Real-time optimistic Kanban updates with strict audit logs",
    "CSV/API bi-directional sync with billing and support systems",
    "Role-based territory views for global sales teams",
  ],
};
