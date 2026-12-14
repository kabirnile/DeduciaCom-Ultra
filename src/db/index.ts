import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { schema } from "./schema";

const globalForDb = globalThis as unknown as {
  deduciaPool?: Pool;
  deduciaDb?: NodePgDatabase<typeof schema>;
};

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && url.startsWith("postgres"));
}

export function getPool(): Pool | null {
  if (!isDatabaseConfigured()) {
    return null;
  }
  if (!globalForDb.deduciaPool) {
    globalForDb.deduciaPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 2500,
    });
  }
  return globalForDb.deduciaPool;
}

export function getDb(): NodePgDatabase<typeof schema> | null {
  const pool = getPool();
  if (!pool) return null;
  if (!globalForDb.deduciaDb) {
    globalForDb.deduciaDb = drizzle(pool, { schema });
  }
  return globalForDb.deduciaDb;
}

export async function canConnectDatabase(): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
