export const DOMAIN_SLUGS = [
  "algebra-lineal",
  "calculo-diferencial",
  "fundamentos-cs",
] as const;

export type DomainSlug = (typeof DOMAIN_SLUGS)[number];

export type Domain = {
  id: string;
  slug: DomainSlug;
  title: string;
  description: string;
  position: number;
};

export type Skill = {
  id: string;
  domainId: string;
  slug: string;
  title: string;
  summary: string;
  position: number;
};

export type SkillPrerequisite = {
  skillId: string;
  prerequisiteId: string;
};

export type ExerciseRole = "practice" | "assessment";

export type NumericAnswer = {
  value: number;
  tolerance?: number;
};

export type VectorAnswer = {
  values: number[];
};

export type MatrixAnswer = {
  values: number[][];
};

export type ChoiceAnswer = {
  options: string[];
  correctIndex: number;
};

type ExerciseBase = {
  id: string;
  skillId: string;
  slug: string;
  role: ExerciseRole;
  prompt: string;
  hints: string[];
};

export type NumericExercise = ExerciseBase & {
  kind: "numeric";
  answer: NumericAnswer;
  solution: NumericAnswer;
};

export type VectorExercise = ExerciseBase & {
  kind: "vector";
  answer: VectorAnswer;
  solution: VectorAnswer;
};

export type MatrixExercise = ExerciseBase & {
  kind: "matrix";
  answer: MatrixAnswer;
  solution: MatrixAnswer;
};

export type ChoiceExercise = ExerciseBase & {
  kind: "choice";
  answer: ChoiceAnswer;
  solution: ChoiceAnswer;
};

export type Exercise =
  | NumericExercise
  | VectorExercise
  | MatrixExercise
  | ChoiceExercise;

export type MasteryState = "learning" | "proficient" | "mastered";
