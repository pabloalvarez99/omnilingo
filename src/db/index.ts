import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as typeof globalThis & {
  omnilingoSql?: ReturnType<typeof postgres>;
};

export function getDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL?.trim();
  return url ? url : undefined;
}

export function getDb(): Database | null {
  const url = getDatabaseUrl();
  if (!url) {
    return null;
  }

  if (!globalForDb.omnilingoSql) {
    globalForDb.omnilingoSql = postgres(url, { prepare: false, max: 1 });
  }

  return drizzle(globalForDb.omnilingoSql, { schema });
}

export async function closeDb(): Promise<void> {
  if (globalForDb.omnilingoSql) {
    await globalForDb.omnilingoSql.end({ timeout: 5 });
    globalForDb.omnilingoSql = undefined;
  }
}

export { schema };
