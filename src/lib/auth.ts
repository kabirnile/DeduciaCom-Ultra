import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { schema } from "@/db/schema";

const globalForAuth = globalThis as unknown as {
  deduciaAuthPool?: Pool;
  deduciaBetterAuth?: ReturnType<typeof createBetterAuthInstance>;
};

export function getOAuthAvailability() {
  const google = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
  const github = Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
      process.env.GITHUB_CLIENT_SECRET?.trim()
  );
  return {
    google,
    github,
    anyConfigured: google || github,
  };
}

function createBetterAuthInstance() {
  const connectionString =
    process.env.DATABASE_URL?.trim() ||
    "postgresql://deducia:deducia_pass@localhost:5432/deducia";

  if (!globalForAuth.deduciaAuthPool) {
    globalForAuth.deduciaAuthPool = new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 2500,
    });
  }

  const db = drizzle(globalForAuth.deduciaAuthPool, { schema });
  const baseURL =
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://deducia.com";
  const secret =
    process.env.BETTER_AUTH_SECRET?.trim() ||
    "deducia_dev_fallback_secret_change_in_production_32";

  const socialProviders: Record<string, Record<string, unknown>> = {};

  if (
    process.env.GOOGLE_CLIENT_ID?.trim() &&
    process.env.GOOGLE_CLIENT_SECRET?.trim()
  ) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID.trim(),
      clientSecret: process.env.GOOGLE_CLIENT_SECRET.trim(),
    };
  }

  if (
    process.env.GITHUB_CLIENT_ID?.trim() &&
    process.env.GITHUB_CLIENT_SECRET?.trim()
  ) {
    socialProviders.github = {
      clientId: process.env.GITHUB_CLIENT_ID.trim(),
      clientSecret: process.env.GITHUB_CLIENT_SECRET.trim(),
      scope: ["read:user", "user:email", "repo"],
    };
  }

  return betterAuth({
    baseURL,
    secret,
    trustedOrigins: [
      "https://deducia.com",
      "https://www.deducia.com",
      "http://localhost:3000",
      "http://localhost:3099",
    ],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
    }),
    socialProviders,
    user: {
      additionalFields: {
        plan: {
          type: "string",
          required: false,
          defaultValue: "free",
          returned: true,
        },
        creditsRemaining: {
          type: "number",
          required: false,
          defaultValue: 25,
          returned: true,
        },
        storageLimitMb: {
          type: "number",
          required: false,
          defaultValue: 1024,
          returned: true,
        },
        storageUsedMb: {
          type: "number",
          required: false,
          defaultValue: 0,
          returned: true,
        },
      },
    },
    plugins: [nextCookies()],
  });
}

export function getAuth() {
  if (!globalForAuth.deduciaBetterAuth) {
    globalForAuth.deduciaBetterAuth = createBetterAuthInstance();
  }
  return globalForAuth.deduciaBetterAuth;
}

export const auth = getAuth();
