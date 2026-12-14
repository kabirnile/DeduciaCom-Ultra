import type { ProductDefinition } from "../types";

export const lmsProduct: ProductDefinition = {
  slug: "lms",
  title: "LMS Platform",
  subtitle: "Courses, live cohorts, assessments & certified learning portals",
  category: "Templates",
  group: "AI & Productivity",
  tags: ["Education", "Cohorts", "Video", "Certificates"],
  previewImage: "/products/lms/preview.svg",
  heroHeadline: "Modern Learning & Cohort Infrastructure.",
  heroDescription:
    "Launch branded academies, cohort-based bootcamps, interactive assessments, and verifiable certificates with zero per-seat tax.",
  defaultPrompt:
    "Create an LMS platform with cohorts, video lessons, and automated grading",
  launchButtonLabel: "Launch LMS Platform",
  features: [
    {
      title: "Structured Curriculum Builder",
      description:
        "Organize modular video lessons, markdown labs, downloadable exercises, and gated cohort milestones.",
    },
    {
      title: "Automated Grading & Quizzes",
      description:
        "Evaluate code exercises, timed quizzes, and capstone rubrics with instant student feedback.",
    },
    {
      title: "Verifiable Credentials",
      description:
        "Issue tamper-evident completion certificates with shareable public verification links.",
    },
  ],
  modules: [
    {
      name: "Course & Cohort Studio",
      summary: "Drip schedules, live workshop calendars, and student cohorts.",
      tags: ["Modules", "Drip Content", "Cohorts"],
    },
    {
      name: "Assessment Engine",
      summary: "Multi-format quizzes, assignments, and instructor review queues.",
      tags: ["Quizzes", "Rubrics", "Grading"],
    },
    {
      name: "Learner Analytics",
      summary: "Track completion curves, drop-off lessons, and cohort engagement.",
      tags: ["Completion", "Retention", "Certificates"],
    },
  ],
  architectureHighlights: [
    "Adaptive video streaming player with chapter bookmarks",
    "Built-in Stripe checkout for paid courses and team licenses",
    "Tenant-ready branding for internal enablement or public academies",
  ],
};
