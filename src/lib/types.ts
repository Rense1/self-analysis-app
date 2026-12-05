export type PeriodId =
  | "kinder"
  | "elementary"
  | "junior"
  | "high1"
  | "high2"
  | "univ1"
  | "univ2"
  | "univ3"
  | "univ4";

export type Grade = 1 | 2 | 3 | 4;

export type ExperienceKind = "good" | "bad";

export interface PeriodEntry {
  id: PeriodId;
  /** -100 〜 100 */
  motivation: number;
  /** 頑張ったこと/楽しかったこと */
  good: string;
  /** 失敗/辛かったこと */
  bad: string;
  /** 当時大切にしていたこと */
  value: string;
}

export interface ExperienceRef {
  periodId: PeriodId;
  kind: ExperienceKind;
}

export interface Strength {
  id: string;
  title: string;
  experiences: ExperienceRef[];
}

export interface Weakness extends Strength {
  /** どう向き合っているか */
  coping: string;
}

export interface Profile {
  nickname: string;
  grade: Grade;
  periods: Record<PeriodId, PeriodEntry>;
  strengths: Strength[];
  weaknesses: Weakness[];
  industries: string[];
  jobs: string[];
  careerReason: string;
  featuredGood: PeriodId | null;
  featuredBad: PeriodId | null;
  currentValue: string;
}

export type StepId =
  | "basic"
  | "history"
  | "graph"
  | "traits"
  | "career"
  | "featured"
  | "current"
  | "sheet";
