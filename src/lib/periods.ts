import type { Grade, PeriodEntry, PeriodId } from "./types";

export interface PeriodDef {
  id: PeriodId;
  label: string;
  /** グラフ軸用の短いラベル */
  short: string;
}

export const ALL_PERIODS: PeriodDef[] = [
  { id: "kinder", label: "幼稚園", short: "幼稚園" },
  { id: "elementary", label: "小学校", short: "小学校" },
  { id: "junior", label: "中学校", short: "中学校" },
  { id: "high1", label: "高校前半", short: "高校前半" },
  { id: "high2", label: "高校後半", short: "高校後半" },
  { id: "univ1", label: "大学1年", short: "大学1年" },
  { id: "univ2", label: "大学2年", short: "大学2年" },
  { id: "univ3", label: "大学3年", short: "大学3年" },
  { id: "univ4", label: "大学4年", short: "大学4年" },
];

export const GRADES: { value: Grade; label: string }[] = [
  { value: 1, label: "大学1年" },
  { value: 2, label: "大学2年" },
  { value: 3, label: "大学3年" },
  { value: 4, label: "大学4年" },
];

export function gradeLabel(grade: Grade): string {
  return GRADES.find((g) => g.value === grade)?.label ?? "";
}

export function periodLabel(id: PeriodId): string {
  return ALL_PERIODS.find((p) => p.id === id)?.label ?? id;
}

export function createEmptyPeriods(): Record<PeriodId, PeriodEntry> {
  return Object.fromEntries(
    ALL_PERIODS.map((p) => [
      p.id,
      { id: p.id, motivation: 0, good: "", bad: "", value: "" },
    ]),
  ) as Record<PeriodId, PeriodEntry>;
}

export const MOTIVATION_MIN = -100;
export const MOTIVATION_MAX = 100;
