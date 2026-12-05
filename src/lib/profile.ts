import { ALL_PERIODS, createEmptyPeriods, periodLabel, type PeriodDef } from "./periods";
import type {
  ExperienceKind,
  ExperienceRef,
  Grade,
  PeriodEntry,
  PeriodId,
  Profile,
  StepId,
} from "./types";

export const MIN_TRAITS = 2;
export const MAX_TRAITS = 3;

export const STEPS: { id: StepId; label: string; description: string }[] = [
  { id: "basic", label: "基本情報", description: "ニックネームと現在の学年" },
  { id: "history", label: "過去の振り返り", description: "時期ごとの経験とモチベーション" },
  { id: "graph", label: "モチベーショングラフ", description: "振り返りから自動作成" },
  { id: "traits", label: "強み・弱み", description: "それが表れた経験とセットで" },
  { id: "career", label: "志望業界・職種", description: "志望先とその理由" },
  { id: "featured", label: "推しエピソード", description: "一番伝えたい経験を選ぶ" },
  { id: "current", label: "今大切にしていること", description: "現在の価値観" },
  { id: "sheet", label: "プロフィールシート", description: "完成！画像で保存" },
];

let idCounter = 0;
export function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

export function createInitialProfile(): Profile {
  return {
    nickname: "",
    grade: 3,
    periods: createEmptyPeriods(),
    strengths: [
      { id: "s-1", title: "", experiences: [] },
      { id: "s-2", title: "", experiences: [] },
    ],
    weaknesses: [
      { id: "w-1", title: "", experiences: [], coping: "" },
      { id: "w-2", title: "", experiences: [], coping: "" },
    ],
    industries: [],
    jobs: [],
    careerReason: "",
    featuredGood: null,
    featuredBad: null,
    currentValue: "",
  };
}

/** 幼稚園〜高校後半 + 大学1年〜現学年 */
export function getActivePeriods(grade: Grade): PeriodDef[] {
  const univIds: PeriodId[] = ["univ1", "univ2", "univ3", "univ4"];
  const excluded = new Set(univIds.slice(grade));
  return ALL_PERIODS.filter((p) => !excluded.has(p.id));
}

export function getActiveEntries(profile: Profile): PeriodEntry[] {
  return getActivePeriods(profile.grade).map((p) => profile.periods[p.id]);
}

/** 狭いグラフ（入力中プレビュー）用の短いラベル */
const COMPACT_LABELS: Record<PeriodId, string> = {
  kinder: "幼",
  elementary: "小",
  junior: "中",
  high1: "高前",
  high2: "高後",
  univ1: "大1",
  univ2: "大2",
  univ3: "大3",
  univ4: "大4",
};

export function getChartPoints(profile: Profile, compactLabels = false) {
  return getActivePeriods(profile.grade).map((p) => ({
    id: p.id,
    label: compactLabels ? COMPACT_LABELS[p.id] : p.short,
    value: profile.periods[p.id].motivation,
  }));
}

export function isActivePeriod(profile: Profile, id: PeriodId): boolean {
  return getActivePeriods(profile.grade).some((p) => p.id === id);
}

export function experienceText(profile: Profile, ref: ExperienceRef): string {
  return profile.periods[ref.periodId]?.[ref.kind]?.trim() ?? "";
}

/** 有効な時期にあり、本文が記入済みの経験か */
export function isValidRef(profile: Profile, ref: ExperienceRef): boolean {
  return isActivePeriod(profile, ref.periodId) && experienceText(profile, ref) !== "";
}

export interface ExperienceOption extends ExperienceRef {
  periodLabel: string;
  text: string;
}

export function getExperienceOptions(
  profile: Profile,
  kind?: ExperienceKind,
): ExperienceOption[] {
  const kinds: ExperienceKind[] = kind ? [kind] : ["good", "bad"];
  const result: ExperienceOption[] = [];
  for (const k of kinds) {
    for (const p of getActivePeriods(profile.grade)) {
      const text = profile.periods[p.id][k].trim();
      if (text) result.push({ periodId: p.id, kind: k, periodLabel: p.label, text });
    }
  }
  return result;
}

/**
 * モチベーションが最も高い時期（同値は全件、時系列順）。
 * 全時期が同じ値（未調整など）の場合は「高かった時期」が無いとみなし空配列。
 */
export function getPeakPeriods(profile: Profile): PeriodEntry[] {
  const entries = getActiveEntries(profile);
  if (entries.length === 0) return [];
  const values = entries.map((e) => e.motivation);
  const max = Math.max(...values);
  if (entries.length > 1 && Math.min(...values) === max) return [];
  return entries.filter((e) => e.motivation === max);
}

/** 有効でなくなった（学年変更・本文削除）経験参照があるか */
export function hasInvalidRefs(profile: Profile, refs: ExperienceRef[]): boolean {
  return refs.some((r) => !isValidRef(profile, r));
}

/** ステップに到達できない場合、最初に未完了のステップ名を返す */
export function blockingStepLabel(index: number, profile: Profile): string | null {
  const s = STEPS.slice(0, index).find((st) => validateStep(st.id, profile).length > 0);
  return s ? s.label : null;
}

/** 保存データを安全な形に整える（欠損・旧形式・不正値への耐性） */
export function normalizeProfile(raw: unknown): Profile {
  const base = createInitialProfile();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<Profile>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const periodIds = new Set(ALL_PERIODS.map((p) => p.id));
  const refs = (v: unknown): ExperienceRef[] =>
    Array.isArray(v)
      ? v.filter(
          (x): x is ExperienceRef =>
            !!x && periodIds.has(x.periodId) && (x.kind === "good" || x.kind === "bad"),
        )
      : [];
  const periodOrNull = (v: unknown): PeriodId | null =>
    typeof v === "string" && periodIds.has(v as PeriodId) ? (v as PeriodId) : null;

  const periods = createEmptyPeriods();
  for (const p of ALL_PERIODS) {
    const saved = (r.periods as Partial<Record<PeriodId, Partial<PeriodEntry>>> | undefined)?.[p.id];
    if (!saved) continue;
    const m = Number(saved.motivation);
    periods[p.id] = {
      id: p.id,
      motivation: Number.isFinite(m) ? Math.max(-100, Math.min(100, Math.round(m))) : 0,
      good: str(saved.good),
      bad: str(saved.bad),
      value: str(saved.value),
    };
  }

  const traits = (v: unknown, fallback: Profile["strengths"]) =>
    Array.isArray(v) && v.length > 0
      ? v.slice(0, MAX_TRAITS).map((t, i) => ({
          id: typeof t?.id === "string" ? t.id : `t-${i}`,
          title: str(t?.title),
          experiences: refs(t?.experiences),
          coping: str(t?.coping),
        }))
      : fallback.map((t) => ({ ...t, coping: "" }));

  return {
    nickname: str(r.nickname),
    grade: ([1, 2, 3, 4] as const).includes(r.grade as Grade) ? (r.grade as Grade) : base.grade,
    periods,
    strengths: traits(r.strengths, base.strengths).map(({ id, title, experiences }) => ({ id, title, experiences })),
    weaknesses: traits(r.weaknesses, base.weaknesses),
    industries: strArr(r.industries),
    jobs: strArr(r.jobs),
    careerReason: str(r.careerReason),
    featuredGood: periodOrNull(r.featuredGood),
    featuredBad: periodOrNull(r.featuredBad),
    currentValue: str(r.currentValue),
  };
}

export function sameRef(a: ExperienceRef, b: ExperienceRef): boolean {
  return a.periodId === b.periodId && a.kind === b.kind;
}

export function kindLabel(kind: ExperienceKind): string {
  return kind === "good" ? "頑張ったこと/楽しかったこと" : "失敗/辛かったこと";
}

export function refLabel(ref: ExperienceRef): string {
  return `${periodLabel(ref.periodId)}・${ref.kind === "good" ? "頑張った" : "失敗"}`;
}

/** ステップの入力チェック。空配列なら通過。 */
export function validateStep(step: StepId, profile: Profile): string[] {
  const errors: string[] = [];
  switch (step) {
    case "basic":
      if (!profile.nickname.trim()) errors.push("ニックネームを入力してください。");
      break;
    case "history":
      for (const p of getActivePeriods(profile.grade)) {
        const e = profile.periods[p.id];
        if (!e.good.trim() && !e.bad.trim()) {
          errors.push(`${p.label}：「頑張ったこと/楽しかったこと」か「失敗/辛かったこと」の少なくとも一方を記入してください。`);
        }
      }
      break;
    case "traits": {
      const groups = [
        { name: "強み", items: profile.strengths },
        { name: "弱み", items: profile.weaknesses },
      ];
      for (const g of groups) {
        if (g.items.length < MIN_TRAITS || g.items.length > MAX_TRAITS) {
          errors.push(`${g.name}は${MIN_TRAITS}〜${MAX_TRAITS}個にしてください。`);
        }
        g.items.forEach((item, i) => {
          const n = `${g.name}${i + 1}`;
          if (!item.title.trim()) errors.push(`${n}：内容を入力してください。`);
          if (!item.experiences.some((r) => isValidRef(profile, r))) {
            errors.push(`${n}：表れている経験を1つ以上選んでください。`);
          }
        });
      }
      profile.weaknesses.forEach((w, i) => {
        if (!w.coping.trim()) errors.push(`弱み${i + 1}：どう向き合っているかを入力してください。`);
      });
      break;
    }
    case "career":
      if (profile.industries.length === 0) errors.push("志望業界を1つ以上選んでください。");
      if (profile.jobs.length === 0) errors.push("志望職種を1つ以上選んでください。");
      if (!profile.careerReason.trim()) errors.push("志望理由を入力してください。");
      break;
    case "featured":
      if (!profile.featuredGood || !isValidRef(profile, { periodId: profile.featuredGood, kind: "good" })) {
        errors.push("「頑張ったこと/楽しかったこと」の推しを1つ選んでください。");
      }
      if (!profile.featuredBad || !isValidRef(profile, { periodId: profile.featuredBad, kind: "bad" })) {
        errors.push("「失敗/辛かったこと」の推しを1つ選んでください。");
      }
      break;
    case "current":
      if (!profile.currentValue.trim()) errors.push("今大切にしていることを入力してください。");
      break;
  }
  return errors;
}

/** このステップより前のステップがすべて通過しているか（ナビ移動可否） */
export function canReachStep(index: number, profile: Profile): boolean {
  return STEPS.slice(0, index).every((s) => validateStep(s.id, profile).length === 0);
}
