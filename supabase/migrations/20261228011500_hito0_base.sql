-- Hito 0: content DAG + learner state for Omnilingo.
-- Content tables are readable by anon/authenticated clients.
-- Learner tables are isolated with auth.uid() = user_id.

CREATE TABLE domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL,
  position integer NOT NULL
);

CREATE TABLE skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id uuid NOT NULL REFERENCES domains (id) ON DELETE CASCADE,
  slug text NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  position integer NOT NULL,
  UNIQUE (domain_id, slug)
);

CREATE TABLE skill_prerequisites (
  skill_id uuid NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  prerequisite_id uuid NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  PRIMARY KEY (skill_id, prerequisite_id),
  CHECK (skill_id <> prerequisite_id)
);

CREATE TABLE exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id uuid NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('practice', 'assessment')),
  kind text NOT NULL CHECK (kind IN ('numeric', 'vector', 'matrix', 'choice')),
  prompt text NOT NULL,
  answer jsonb NOT NULL,
  hints jsonb NOT NULL,
  solution jsonb NOT NULL
);

CREATE TABLE user_skill_state (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  mastery text NOT NULL CHECK (mastery IN ('learning', 'proficient', 'mastered')),
  clean_streak integer NOT NULL DEFAULT 0,
  fsrs_card jsonb NOT NULL,
  due_at timestamptz NOT NULL,
  stability double precision NOT NULL DEFAULT 0,
  difficulty double precision NOT NULL DEFAULT 0,
  reps integer NOT NULL DEFAULT 0,
  lapses integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, skill_id)
);

CREATE INDEX user_skill_state_user_id_due_at_idx
  ON user_skill_state (user_id, due_at);

CREATE TABLE lesson_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  domain_id uuid NOT NULL REFERENCES domains (id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('diagnostic', 'lesson', 'assessment')),
  status text NOT NULL CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  queue jsonb NOT NULL DEFAULT '[]'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  xp_earned integer NOT NULL DEFAULT 0
);

CREATE TABLE review_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES lesson_sessions (id) ON DELETE CASCADE,
  item_index integer NOT NULL,
  skill_id uuid NOT NULL REFERENCES skills (id) ON DELETE CASCADE,
  exercise_id uuid NOT NULL REFERENCES exercises (id) ON DELETE CASCADE,
  correct boolean NOT NULL,
  hints_used integer NOT NULL DEFAULT 0,
  attempts integer NOT NULL DEFAULT 1,
  duration_ms integer NOT NULL,
  rating integer NOT NULL,
  xp integer NOT NULL DEFAULT 0,
  fsrs_revlog jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, item_index)
);

CREATE TABLE user_streaks (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  "current" integer NOT NULL DEFAULT 0,
  longest integer NOT NULL DEFAULT 0,
  last_active_date date,
  timezone text NOT NULL DEFAULT 'UTC',
  xp_total integer NOT NULL DEFAULT 0,
  show_gamification boolean NOT NULL DEFAULT true
);

ALTER TABLE domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_prerequisites ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skill_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_streaks ENABLE ROW LEVEL SECURITY;

CREATE POLICY domains_select_public
  ON domains FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY skills_select_public
  ON skills FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY skill_prerequisites_select_public
  ON skill_prerequisites FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY exercises_select_public
  ON exercises FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY user_skill_state_select_own
  ON user_skill_state FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY user_skill_state_insert_own
  ON user_skill_state FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_skill_state_update_own
  ON user_skill_state FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_skill_state_delete_own
  ON user_skill_state FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY lesson_sessions_select_own
  ON lesson_sessions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY lesson_sessions_insert_own
  ON lesson_sessions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY lesson_sessions_update_own
  ON lesson_sessions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY lesson_sessions_delete_own
  ON lesson_sessions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY review_logs_select_own
  ON review_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY review_logs_insert_own
  ON review_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY review_logs_update_own
  ON review_logs FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY review_logs_delete_own
  ON review_logs FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY user_streaks_select_own
  ON user_streaks FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY user_streaks_insert_own
  ON user_streaks FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_streaks_update_own
  ON user_streaks FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY user_streaks_delete_own
  ON user_streaks FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT ON domains, skills, skill_prerequisites, exercises TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON user_skill_state, lesson_sessions, review_logs, user_streaks
  TO authenticated;
