import { asc } from "drizzle-orm";
import { connection } from "next/server";
import { getDatabaseUrl, getDb } from "./index";
import { domains } from "./schema";

export type HomeDomain = {
  slug: string;
  title: string;
  description: string;
};

export type HomeDomainsResult =
  | { status: "unconfigured" }
  | { status: "error" }
  | { status: "ok"; domains: HomeDomain[] };

export async function loadHomeDomains(): Promise<HomeDomainsResult> {
  if (!getDatabaseUrl()) {
    return { status: "unconfigured" };
  }

  await connection();

  const db = getDb();
  if (!db) {
    return { status: "unconfigured" };
  }

  try {
    const rows = await db
      .select({
        slug: domains.slug,
        title: domains.title,
        description: domains.description,
      })
      .from(domains)
      .orderBy(asc(domains.position));

    return { status: "ok", domains: rows };
  } catch {
    return { status: "error" };
  }
}
