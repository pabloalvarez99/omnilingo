import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
import postgres from "postgres";

config({ path: ".env" });
config({ path: ".env.local" });

async function authUidExists(sql: postgres.Sql): Promise<boolean> {
  const rows = await sql<{ exists: boolean }[]>`
    SELECT EXISTS (
      SELECT 1
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'auth' AND p.proname = 'uid'
    ) AS exists
  `;
  return Boolean(rows[0]?.exists);
}

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is required to run migrations");
  }

  const sql = postgres(url, { max: 1 });
  try {
    if (!(await authUidExists(sql))) {
      const bootstrap = await readFile(
        path.join(process.cwd(), "scripts/local-postgres-bootstrap.sql"),
        "utf8",
      );
      await sql.unsafe(bootstrap);
    }

    const currentUser = await sql<{ current_user: string }[]>`
      SELECT current_user
    `;
    const roleName = currentUser[0]?.current_user;
    if (roleName) {
      await sql.unsafe(`GRANT authenticated TO ${quoteIdent(roleName)}`);
      await sql.unsafe(`GRANT anon TO ${quoteIdent(roleName)}`);
    }

    const migrationsDir = path.join(process.cwd(), "supabase/migrations");
    const files = (await readdir(migrationsDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const migration = await readFile(path.join(migrationsDir, file), "utf8");
      await sql.unsafe(migration);
      console.log(`Applied ${file}`);
    }
  } finally {
    await sql.end({ timeout: 5 });
  }
}

function quoteIdent(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
