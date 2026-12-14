import type { ProductDefinition } from "../types";

export const ecommerceProduct: ProductDefinition = {
  slug: "ecommerce",
  title: "E-Commerce",
  subtitle:
    "Composable headless storefronts, multi-region carts & B2B order orchestration",
  category: "Products",
  group: "Commerce & Ops",
  tags: ["Headless", "Multi-Region", "B2B & D2C", "OMS", "Payments"],
  previewImage: "/products/ecommerce/showcase-1.webp",
  heroHeadline: "Composable Enterprise E-Commerce, Ready to Launch.",
  heroDescription:
    "Deploy modular headless storefronts, native multi-region carts, multi-warehouse inventory orchestration, and B2B procurement workflows in minutes—powered by Deducia's clean commerce architecture.",
  defaultPrompt: "Build an enterprise E-Commerce platform",
  launchButtonLabel: "Launch E-Commerce Platform",
  gallery: [
    {
      id: "admin-catalog",
      title: "Catalog & Product Workspace",
      subtitle:
        "Structured SKU variants, media galleries, collections, and price lists in one responsive admin cockpit.",
      image: "/products/ecommerce/showcase-1.webp",
      badge: "Admin Dashboard",
    },
    {
      id: "sales-channels",
      title: "Omnichannel Sales & B2B Portals",
      subtitle:
        "Manage US/EU webshops, B2B wholesale portals, mobile apps, and marketplace feeds from one catalog.",
      image: "/products/ecommerce/showcase-2.webp",
      badge: "Multi-Storefront",
    },
    {
      id: "inventory-engine",
      title: "Multi-Warehouse Inventory Matrix",
      subtitle:
        "Track real-time stock counts, location toggles, and split fulfillment reservations across global hubs.",
      image: "/products/ecommerce/showcase-3.webp",
      badge: "Inventory Engine",
    },
    {
      id: "global-regions",
      title: "Multi-Region Currency & Tax Rules",
      subtitle:
        "Configure regional EUR/USD/INR pricing, automatic VAT/GST tax rules, and localized Stripe providers.",
      image: "/products/ecommerce/showcase-4.webp",
      badge: "Global Regions",
    },
    {
      id: "b2b-promotions",
      title: "Targeted Promotions & B2B Pricing",
      subtitle:
        "Granular coupon codes, automatic discounts, and customer-group rules scoped directly to B2B portals.",
      image: "/products/ecommerce/showcase-5.webp",
      badge: "B2B & Checkout",
    },
    {
      id: "cloud-scale",
      title: "Auto-Scaling Commerce Cloud",
      subtitle:
        "Handle flash drops and peak traffic surges cleanly with elastic compute and edge caching.",
      image: "/products/ecommerce/infrastructure.webp",
      badge: "Cloud Scale",
    },
  ],
  features: [
    {
      title: "Modular Commerce Architecture",
      description:
        "Independent Product, Cart, Order, Pricing, Customer, and Region modules prevent monolith bottlenecks and simplify custom extensions.",
    },
    {
      title: "Native Multi-Region & Tax Engine",
      description:
        "Define explicit price lists per region alongside automated VAT/GST calculation and localized payment gateway routing.",
    },
    {
      title: "Enterprise B2B & RFQ Suites",
      description:
        "Built-in corporate company accounts, employee spending limits, approval workflows, and Request-for-Quote negotiations.",
    },
  ],
  modules: [
    {
      name: "Modular Commerce Engine",
      summary:
        "Decoupled Product, Cart, Pricing, Order, Customer, and Inventory modules designed for horizontal scale.",
      tags: ["Product", "Cart", "Pricing"],
    },
    {
      name: "Transactional Workflows",
      summary:
        "Orchestrate multi-step checkout, stock reservation, and payment capture with automatic saga rollbacks.",
      tags: ["Retries", "Rollback", "Idempotent"],
    },
    {
      name: "Native Multi-Region & Tax",
      summary:
        "Explicit per-region price lists, localized currencies, VAT/GST tax regions, and regional fulfillment rules.",
      tags: ["Multi-Currency", "VAT / GST", "Price Lists"],
    },
    {
      name: "Multi-Warehouse OMS",
      summary:
        "Track omnichannel orders across web, mobile, and POS with split shipments, returns, and exchanges.",
      tags: ["Stock Locations", "Returns", "Swaps"],
    },
    {
      name: "Enterprise B2B & RFQ",
      summary:
        "Company hierarchies, employee cart approval limits, custom catalogs, and structured quote negotiations.",
      tags: ["Company Accounts", "Approvals", "Quotes"],
    },
    {
      name: "Headless Next.js Storefront",
      summary:
        "Sub-50ms edge product pages, instant region switching, persistent carts, and zero-compromise custom UI.",
      tags: ["React 19", "Edge SSR", "Zero Lock-In"],
    },
  ],
  architectureHighlights: [
    "Decoupled headless storefront + REST/workflow orchestration backend",
    "Saga-safe checkout ensuring zero overselling across multi-warehouse stock",
    "First-class B2B company groups, spending limits, and custom price lists",
    "Ready for Stripe, Klarna, UPI, Razorpay, and multi-carrier fulfillment",
  ],
};
