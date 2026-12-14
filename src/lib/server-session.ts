import crypto from "crypto";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth, getOAuthAvailability } from "@/lib/auth";
import { canConnectDatabase, getDb } from "@/db";
import { user as userTable } from "@/db/schema";

export const DEMO_COOKIE_NAME = "deducia_demo_session";
export const DEMO_USER_ID = "demo-builder-user";

export interface ActiveSessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  plan: string;
  creditsRemaining: number;
  storageLimitMb: number;
  storageUsedMb: number;
  isDemo: boolean;
}

function getSigningSecret(): string {
  return (
    process.env.BETTER_AUTH_SECRET?.trim() ||
    "deducia_dev_fallback_secret_change_in_production_32"
  );
}

export function signDemoToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyDemoToken(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  try {
    if (
      !crypto.timingSafeEqual(
        Buffer.from(sig, "utf8"),
        Buffer.from(expected, "utf8")
      )
    ) {
      return null;
    }
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { uid?: string };
    return parsed.uid || null;
  } catch {
    return null;
  }
}

interface GlobalDevUserMap {
  users: Map<string, ActiveSessionUser>;
}

const g = globalThis as unknown as { __deduciaDemoUsers?: GlobalDevUserMap };

export function getMemoryUserStore(): Map<string, ActiveSessionUser> {
  if (!g.__deduciaDemoUsers) {
    g.__deduciaDemoUsers = { users: new Map() };
  }
  return g.__deduciaDemoUsers.users;
}

export async function ensureDemoUser(): Promise<ActiveSessionUser> {
  const defaultDemo: ActiveSessionUser = {
    id: DEMO_USER_ID,
    name: "Demo Builder",
    email: "builder@deducia.com",
    image: null,
    plan: "free",
    creditsRemaining: 25,
    storageLimitMb: 1024,
    storageUsedMb: 0,
    isDemo: true,
  };

  if (await canConnectDatabase()) {
    const db = getDb();
    if (db) {
      const existing = await db
        .select()
        .from(userTable)
        .where(eq(userTable.id, DEMO_USER_ID))
        .limit(1);

      if (existing[0]) {
        return {
          id: existing[0].id,
          name: existing[0].name,
          email: existing[0].email,
          image: existing[0].image,
          plan: existing[0].plan,
          creditsRemaining: existing[0].creditsRemaining,
          storageLimitMb: existing[0].storageLimitMb,
          storageUsedMb: existing[0].storageUsedMb,
          isDemo: true,
        };
      }

      await db
        .insert(userTable)
        .values({
          id: DEMO_USER_ID,
          name: "Demo Builder",
          email: "builder@deducia.com",
          emailVerified: true,
          plan: "free",
          creditsRemaining: 25,
          storageLimitMb: 1024,
          storageUsedMb: 0,
        })
        .onConflictDoNothing();

      return defaultDemo;
    }
  }

  const mem = getMemoryUserStore();
  if (!mem.has(DEMO_USER_ID)) {
    mem.set(DEMO_USER_ID, defaultDemo);
  }
  return mem.get(DEMO_USER_ID)!;
}

export async function getActiveSession(): Promise<ActiveSessionUser | null> {
  try {
    const dbReady = await canConnectDatabase();
    if (dbReady) {
      const sessionRes = await auth.api.getSession({
        headers: await headers(),
      });
      if (sessionRes?.user?.id) {
        const db = getDb();
        if (db) {
          const rows = await db
            .select()
            .from(userTable)
            .where(eq(userTable.id, sessionRes.user.id))
            .limit(1);
          const u = rows[0];
          if (u) {
            return {
              id: u.id,
              name: u.name,
              email: u.email,
              image: u.image,
              plan: u.plan,
              creditsRemaining: u.creditsRemaining,
              storageLimitMb: u.storageLimitMb,
              storageUsedMb: u.storageUsedMb,
              isDemo: false,
            };
          }
        }
      }
    }
  } catch {
    // Fall through to demo cookie verification if DB is unreachable locally
  }

  const oauth = getOAuthAvailability();
  if (oauth.anyConfigured && process.env.ALLOW_DEMO_AUTH !== "true") {
    return null;
  }

  const cookieStore = await cookies();
  const demoCookie = cookieStore.get(DEMO_COOKIE_NAME)?.value;
  const uid = verifyDemoToken(demoCookie);
  if (!uid) {
    return null;
  }

  return ensureDemoUser();
}
