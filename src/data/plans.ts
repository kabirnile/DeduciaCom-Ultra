export type BillingCycle = "monthly" | "yearly";
export type PaidPlanId = "pro" | "business";

export interface CreditTierOption {
  credits: number;
  label: string;
  monthlyInr: number;
  yearlyMonthlyInr: number;
}

export const PRO_CREDIT_TIERS: CreditTierOption[] = [
  { credits: 100, label: "100 monthly credits", monthlyInr: 499, yearlyMonthlyInr: 399 },
  { credits: 250, label: "250 monthly credits", monthlyInr: 999, yearlyMonthlyInr: 799 },
  { credits: 500, label: "500 monthly credits", monthlyInr: 1899, yearlyMonthlyInr: 1519 },
];

export const BUSINESS_CREDIT_TIERS: CreditTierOption[] = [
  { credits: 500, label: "500 monthly credits", monthlyInr: 4499, yearlyMonthlyInr: 3749 },
  { credits: 1000, label: "1,000 monthly credits", monthlyInr: 7999, yearlyMonthlyInr: 6649 },
  { credits: 2500, label: "2,500 monthly credits", monthlyInr: 16999, yearlyMonthlyInr: 14149 },
];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function resolvePlanPricing(
  planId: PaidPlanId,
  credits: number,
  billingCycle: BillingCycle
): {
  planId: PaidPlanId;
  credits: number;
  monthlyDisplayInr: number;
  chargeTotalInr: number;
  storageLimitMb: number;
} | null {
  const tiers = planId === "pro" ? PRO_CREDIT_TIERS : BUSINESS_CREDIT_TIERS;
  const match = tiers.find((t) => t.credits === credits) || tiers[0];
  if (!match) return null;

  const monthlyDisplayInr =
    billingCycle === "yearly" ? match.yearlyMonthlyInr : match.monthlyInr;
  const chargeTotalInr =
    billingCycle === "yearly" ? monthlyDisplayInr * 12 : monthlyDisplayInr;

  return {
    planId,
    credits: match.credits,
    monthlyDisplayInr,
    chargeTotalInr,
    storageLimitMb: planId === "pro" ? 5120 : 25600,
  };
}

export const PLAN_FAQS = [
  {
    q: "What is Deducia and how does it work?",
    a: "Deducia is an all-in-one AI software infrastructure platform hosted at deducia.com. Describe your product idea from the homepage or inside Deducia Studio, and our multi-tenant runtime scaffolds code, previews it live, and pushes directly to GitHub.",
  },
  {
    q: "What is a credit?",
    a: "A credit represents one AI build or iteration turn inside Deducia Studio. Every free account includes 25 starter credits so you can design, test, and preview applications immediately.",
  },
  {
    q: "How do I use credits in Deducia?",
    a: "Each time you send a prompt to build, refactor, or inspect files in /studio, credits are deducted transparently based on workspace execution and recorded in your usage ledger.",
  },
  {
    q: "Do credits expire?",
    a: "Paid Pro and Business plans include monthly credit rollovers while your subscription remains active. Free starter credits never expire while exploring the platform.",
  },
  {
    q: "What happens to my credits if my subscription ends?",
    a: "When a subscription lapses or cancels, unused rollover credits pause until renewal, while all projects, generated repositories, and exported code remain fully yours.",
  },
  {
    q: "Are credits refundable?",
    a: "Unused subscription orders may be reviewed for refund eligibility within 7 days of purchase by contacting kabirnile@gmail.com with your Razorpay order ID.",
  },
  {
    q: "What is included in free (1 GB storage) and paid plans (5 GB+ storage)?",
    a: "Free accounts include 25 credits, 1 GB cloud workspace storage, and live previewing. Pro unlocks 5 GB storage, custom domains, badge removal, and priority GitHub sync; Business scales to 25 GB storage and team role controls.",
  },
  {
    q: "Can I push my code to GitHub and self-host?",
    a: "Yes. Every Studio workspace includes one-click GitHub Push via your GitHub OAuth account, and you can export or self-host your Next.js apps anywhere with zero vendor lock-in.",
  },
];
