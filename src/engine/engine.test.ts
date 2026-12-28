import { readFileSync } from "node:fs";
import path from "node:path";
import { DefaultScheduler, Rating } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import { seedCatalog } from "../db/seed-data";
import {
  exerciseSchema,
  seedCatalogSchema,
  skillPrerequisiteSchema,
} from "./index";

describe("ts-fsrs runtime", () => {
  it("schedules a review with DefaultScheduler on Node 24", async () => {
    expect(Number(process.versions.node.split(".")[0])).toBeGreaterThanOrEqual(
      24,
    );

    const now = new Date("2026-01-01T00:00:00.000Z");
    const scheduler = await DefaultScheduler({ enableFuzz: false });
    const card = scheduler.newCard({ now });
    const result = scheduler.review({ card, grade: Rating.Good, now });

    expect(result.card.reps).toBe(1);
    expect(result.revlog.rating).toBe(Rating.Good);
    expect(result.card.dueAt.getTime()).toBeGreaterThan(now.getTime());
  });
});

describe("Zod content schemas", () => {
  it("accepts the multi-domain seed catalog", () => {
    const parsed = seedCatalogSchema.parse(seedCatalog);
    expect(parsed.domains.map((domain) => domain.slug)).toEqual([
      "algebra-lineal",
      "calculo-diferencial",
      "fundamentos-cs",
    ]);
    expect(parsed.domains.flatMap((domain) => domain.skills)).toHaveLength(3);
  });

  it("rejects invalid exercise payloads and self-prerequisites", () => {
    const invalidExercise = exerciseSchema.safeParse({
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01",
      skillId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      slug: "broken",
      role: "practice",
      kind: "choice",
      prompt: "Elige",
      hints: [],
      answer: { options: ["a"], correctIndex: 4 },
      solution: { options: ["a"], correctIndex: 4 },
    });
    expect(invalidExercise.success).toBe(false);

    const selfPrerequisite = skillPrerequisiteSchema.safeParse({
      skillId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      prerequisiteId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    });
    expect(selfPrerequisite.success).toBe(false);

    const invalidCatalog = seedCatalogSchema.safeParse({
      domains: seedCatalog.domains.slice(0, 2),
    });
    expect(invalidCatalog.success).toBe(false);
  });
});

describe("SQL migration", () => {
  it("declares the eight Hito 0 tables and learner RLS policies", () => {
    const sql = readFileSync(
      path.join(
        process.cwd(),
        "supabase/migrations/20261228011500_hito0_base.sql",
      ),
      "utf8",
    );

    for (const table of [
      "domains",
      "skills",
      "skill_prerequisites",
      "exercises",
      "user_skill_state",
      "lesson_sessions",
      "review_logs",
      "user_streaks",
    ]) {
      expect(sql).toContain(`CREATE TABLE ${table}`);
    }

    expect(sql).toContain("CHECK (skill_id <> prerequisite_id)");
    expect(sql).toContain("UNIQUE (domain_id, slug)");
    expect(sql).toContain("UNIQUE (session_id, item_index)");
    expect(sql).toContain("user_skill_state_user_id_due_at_idx");

    for (const table of [
      "user_skill_state",
      "lesson_sessions",
      "review_logs",
      "user_streaks",
    ]) {
      expect(sql).toContain(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
      expect(sql).toContain(`ON ${table} FOR SELECT TO authenticated`);
      expect(sql).toContain(`ON ${table} FOR INSERT TO authenticated`);
      expect(sql).toContain(`ON ${table} FOR UPDATE TO authenticated`);
      expect(sql).toContain(`ON ${table} FOR DELETE TO authenticated`);
    }

    expect(sql.match(/auth\.uid\(\) = user_id/g)?.length).toBeGreaterThanOrEqual(
      16,
    );
  });
});
