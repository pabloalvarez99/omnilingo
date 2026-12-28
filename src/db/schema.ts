import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgPolicy,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { anonRole, authenticatedRole, authUsers } from "drizzle-orm/supabase";

export const domains = pgTable(
  "domains",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    position: integer("position").notNull(),
  },
  () => [
    pgPolicy("domains_select_public", {
      for: "select",
      to: [anonRole, authenticatedRole],
      using: sql`true`,
    }),
  ],
).enableRLS();

export const skills = pgTable(
  "skills",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    domainId: uuid("domain_id")
      .notNull()
      .references(() => domains.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    position: integer("position").notNull(),
  },
  (table) => [
    unique("skills_domain_id_slug_unique").on(table.domainId, table.slug),
    pgPolicy("skills_select_public", {
      for: "select",
      to: [anonRole, authenticatedRole],
      using: sql`true`,
    }),
  ],
).enableRLS();

export const skillPrerequisites = pgTable(
  "skill_prerequisites",
  {
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    prerequisiteId: uuid("prerequisite_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.skillId, table.prerequisiteId] }),
    check(
      "skill_prerequisites_skill_id_neq_prerequisite_id",
      sql`${table.skillId} <> ${table.prerequisiteId}`,
    ),
    pgPolicy("skill_prerequisites_select_public", {
      for: "select",
      to: [anonRole, authenticatedRole],
      using: sql`true`,
    }),
  ],
).enableRLS();

export const exercises = pgTable(
  "exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    role: text("role").notNull(),
    kind: text("kind").notNull(),
    prompt: text("prompt").notNull(),
    answer: jsonb("answer").notNull(),
    hints: jsonb("hints").notNull(),
    solution: jsonb("solution").notNull(),
  },
  (table) => [
    check(
      "exercises_role_check",
      sql`${table.role} in ('practice', 'assessment')`,
    ),
    check(
      "exercises_kind_check",
      sql`${table.kind} in ('numeric', 'vector', 'matrix', 'choice')`,
    ),
    pgPolicy("exercises_select_public", {
      for: "select",
      to: [anonRole, authenticatedRole],
      using: sql`true`,
    }),
  ],
).enableRLS();

export const userSkillState = pgTable(
  "user_skill_state",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    mastery: text("mastery").notNull(),
    cleanStreak: integer("clean_streak").notNull().default(0),
    fsrsCard: jsonb("fsrs_card").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true, mode: "date" }).notNull(),
    stability: doublePrecision("stability").notNull().default(0),
    difficulty: doublePrecision("difficulty").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.skillId] }),
    check(
      "user_skill_state_mastery_check",
      sql`${table.mastery} in ('learning', 'proficient', 'mastered')`,
    ),
    index("user_skill_state_user_id_due_at_idx").on(table.userId, table.dueAt),
    pgPolicy("user_skill_state_select_own", {
      for: "select",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("user_skill_state_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("user_skill_state_update_own", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("user_skill_state_delete_own", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS();

export const lessonSessions = pgTable(
  "lesson_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    domainId: uuid("domain_id")
      .notNull()
      .references(() => domains.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    status: text("status").notNull(),
    queue: jsonb("queue").notNull().default([]),
    startedAt: timestamp("started_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
    xpEarned: integer("xp_earned").notNull().default(0),
  },
  (table) => [
    check(
      "lesson_sessions_kind_check",
      sql`${table.kind} in ('diagnostic', 'lesson', 'assessment')`,
    ),
    check(
      "lesson_sessions_status_check",
      sql`${table.status} in ('in_progress', 'completed', 'abandoned')`,
    ),
    pgPolicy("lesson_sessions_select_own", {
      for: "select",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("lesson_sessions_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("lesson_sessions_update_own", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("lesson_sessions_delete_own", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS();

export const reviewLogs = pgTable(
  "review_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => lessonSessions.id, { onDelete: "cascade" }),
    itemIndex: integer("item_index").notNull(),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    correct: boolean("correct").notNull(),
    hintsUsed: integer("hints_used").notNull().default(0),
    attempts: integer("attempts").notNull().default(1),
    durationMs: integer("duration_ms").notNull(),
    rating: integer("rating").notNull(),
    xp: integer("xp").notNull().default(0),
    fsrsRevlog: jsonb("fsrs_revlog").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("review_logs_session_id_item_index_unique").on(
      table.sessionId,
      table.itemIndex,
    ),
    pgPolicy("review_logs_select_own", {
      for: "select",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("review_logs_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("review_logs_update_own", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("review_logs_delete_own", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS();

export const userStreaks = pgTable(
  "user_streaks",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    current: integer("current").notNull().default(0),
    longest: integer("longest").notNull().default(0),
    lastActiveDate: date("last_active_date"),
    timezone: text("timezone").notNull().default("UTC"),
    xpTotal: integer("xp_total").notNull().default(0),
    showGamification: boolean("show_gamification").notNull().default(true),
  },
  (table) => [
    pgPolicy("user_streaks_select_own", {
      for: "select",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("user_streaks_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("user_streaks_update_own", {
      for: "update",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
      withCheck: sql`auth.uid() = ${table.userId}`,
    }),
    pgPolicy("user_streaks_delete_own", {
      for: "delete",
      to: authenticatedRole,
      using: sql`auth.uid() = ${table.userId}`,
    }),
  ],
).enableRLS();
