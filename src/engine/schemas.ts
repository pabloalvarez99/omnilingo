import { z } from "zod";
import { DOMAIN_SLUGS } from "./types";

const uuidSchema = z.uuid();
const slugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const domainSlugSchema = z.enum(DOMAIN_SLUGS);

export const domainSchema = z.object({
  id: uuidSchema,
  slug: domainSlugSchema,
  title: z.string().min(1),
  description: z.string().min(1),
  position: z.int().nonnegative(),
});

export const skillSchema = z.object({
  id: uuidSchema,
  domainId: uuidSchema,
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  position: z.int().nonnegative(),
});

export const skillPrerequisiteSchema = z
  .object({
    skillId: uuidSchema,
    prerequisiteId: uuidSchema,
  })
  .refine((value) => value.skillId !== value.prerequisiteId, {
    message: "A skill cannot be a prerequisite of itself",
  });

export const masteryStateSchema = z.enum(["learning", "proficient", "mastered"]);

export const numericAnswerSchema = z.object({
  value: z.number(),
  tolerance: z.number().nonnegative().optional(),
});

export const vectorAnswerSchema = z.object({
  values: z.array(z.number()).min(1),
});

export const matrixAnswerSchema = z.object({
  values: z.array(z.array(z.number()).min(1)).min(1),
});

export const choiceAnswerSchema = z
  .object({
    options: z.array(z.string().min(1)).min(2),
    correctIndex: z.int().nonnegative(),
  })
  .refine((value) => value.correctIndex < value.options.length, {
    message: "correctIndex must point to an existing option",
  });

const exerciseBaseSchema = z.object({
  id: uuidSchema,
  skillId: uuidSchema,
  slug: slugSchema,
  role: z.enum(["practice", "assessment"]),
  prompt: z.string().min(1),
  hints: z.array(z.string().min(1)),
});

export const numericExerciseSchema = exerciseBaseSchema.extend({
  kind: z.literal("numeric"),
  answer: numericAnswerSchema,
  solution: numericAnswerSchema,
});

export const vectorExerciseSchema = exerciseBaseSchema.extend({
  kind: z.literal("vector"),
  answer: vectorAnswerSchema,
  solution: vectorAnswerSchema,
});

export const matrixExerciseSchema = exerciseBaseSchema.extend({
  kind: z.literal("matrix"),
  answer: matrixAnswerSchema,
  solution: matrixAnswerSchema,
});

export const choiceExerciseSchema = exerciseBaseSchema.extend({
  kind: z.literal("choice"),
  answer: choiceAnswerSchema,
  solution: choiceAnswerSchema,
});

export const exerciseSchema = z.discriminatedUnion("kind", [
  numericExerciseSchema,
  vectorExerciseSchema,
  matrixExerciseSchema,
  choiceExerciseSchema,
]);

export const seedSkillSchema = skillSchema.extend({
  exercises: z.array(exerciseSchema).min(1),
});

export const seedDomainSchema = domainSchema.extend({
  skills: z.array(seedSkillSchema).min(1),
});

export const seedCatalogSchema = z
  .object({
    domains: z.array(seedDomainSchema).length(3),
  })
  .superRefine((catalog, ctx) => {
    const slugs = catalog.domains.map((domain) => domain.slug);
    for (const expected of DOMAIN_SLUGS) {
      if (!slugs.includes(expected)) {
        ctx.addIssue({
          code: "custom",
          message: `Missing required domain slug: ${expected}`,
        });
      }
    }

    const exerciseSlugs = new Set<string>();
    for (const domain of catalog.domains) {
      for (const skill of domain.skills) {
        if (skill.domainId !== domain.id) {
          ctx.addIssue({
            code: "custom",
            message: `Skill ${skill.slug} domainId does not match domain ${domain.slug}`,
          });
        }
        for (const exercise of skill.exercises) {
          if (exercise.skillId !== skill.id) {
            ctx.addIssue({
              code: "custom",
              message: `Exercise ${exercise.slug} skillId does not match skill ${skill.slug}`,
            });
          }
          if (exerciseSlugs.has(exercise.slug)) {
            ctx.addIssue({
              code: "custom",
              message: `Duplicate exercise slug: ${exercise.slug}`,
            });
          }
          exerciseSlugs.add(exercise.slug);
        }
      }
    }
  });

export type SeedCatalog = z.infer<typeof seedCatalogSchema>;
