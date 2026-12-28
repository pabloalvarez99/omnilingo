import { config } from "dotenv";
import { and, eq } from "drizzle-orm";
import { seedCatalogSchema } from "../engine";
import { closeDb, getDb } from "./index";
import { domains, exercises, skills } from "./schema";
import { seedCatalog } from "./seed-data";

config({ path: ".env" });
config({ path: ".env.local" });

export async function seedDatabase(): Promise<{
  domains: number;
  skills: number;
  exercises: number;
}> {
  const catalog = seedCatalogSchema.parse(seedCatalog);
  const db = getDb();
  if (!db) {
    throw new Error("DATABASE_URL is required to seed the database");
  }

  for (const domain of catalog.domains) {
    await db
      .insert(domains)
      .values({
        id: domain.id,
        slug: domain.slug,
        title: domain.title,
        description: domain.description,
        position: domain.position,
      })
      .onConflictDoUpdate({
        target: domains.slug,
        set: {
          title: domain.title,
          description: domain.description,
          position: domain.position,
        },
      });

    const [storedDomain] = await db
      .select({ id: domains.id })
      .from(domains)
      .where(eq(domains.slug, domain.slug));

    if (!storedDomain) {
      throw new Error(`Domain ${domain.slug} was not stored`);
    }

    for (const skill of domain.skills) {
      await db
        .insert(skills)
        .values({
          id: skill.id,
          domainId: storedDomain.id,
          slug: skill.slug,
          title: skill.title,
          summary: skill.summary,
          position: skill.position,
        })
        .onConflictDoUpdate({
          target: [skills.domainId, skills.slug],
          set: {
            title: skill.title,
            summary: skill.summary,
            position: skill.position,
          },
        });

      const [storedSkill] = await db
        .select({ id: skills.id })
        .from(skills)
        .where(
          and(eq(skills.domainId, storedDomain.id), eq(skills.slug, skill.slug)),
        );

      if (!storedSkill) {
        throw new Error(`Skill ${skill.slug} was not stored`);
      }

      for (const exercise of skill.exercises) {
        await db
          .insert(exercises)
          .values({
            id: exercise.id,
            skillId: storedSkill.id,
            slug: exercise.slug,
            role: exercise.role,
            kind: exercise.kind,
            prompt: exercise.prompt,
            answer: exercise.answer,
            hints: exercise.hints,
            solution: exercise.solution,
          })
          .onConflictDoUpdate({
            target: exercises.slug,
            set: {
              skillId: storedSkill.id,
              role: exercise.role,
              kind: exercise.kind,
              prompt: exercise.prompt,
              answer: exercise.answer,
              hints: exercise.hints,
              solution: exercise.solution,
            },
          });
      }
    }
  }

  const domainCount = await db.$count(domains);
  const skillCount = await db.$count(skills);
  const exerciseCount = await db.$count(exercises);

  return {
    domains: domainCount,
    skills: skillCount,
    exercises: exerciseCount,
  };
}

async function main(): Promise<void> {
  try {
    const counts = await seedDatabase();
    console.log(
      `Seed complete: ${counts.domains} domains, ${counts.skills} skills, ${counts.exercises} exercises`,
    );
  } finally {
    await closeDb();
  }
}

const isDirectRun = process.argv[1]?.includes("seed");
if (isDirectRun) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
