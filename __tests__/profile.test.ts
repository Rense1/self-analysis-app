import {
  canReachStep,
  createInitialProfile,
  getActivePeriods,
  getExperienceOptions,
  getPeakPeriods,
  isValidRef,
  normalizeProfile,
  validateStep,
} from "@/lib/profile";
import type { Profile } from "@/lib/types";

function filledProfile(): Profile {
  const p = createInitialProfile();
  p.nickname = "たろう";
  p.grade = 2;
  for (const def of getActivePeriods(p.grade)) {
    p.periods[def.id].good = `${def.label}で頑張った`;
    p.periods[def.id].bad = `${def.label}で失敗`;
  }
  return p;
}

describe("getActivePeriods", () => {
  it("大学1年なら幼稚園〜大学1年の6区分", () => {
    expect(getActivePeriods(1).map((p) => p.id)).toEqual([
      "kinder", "elementary", "junior", "high1", "high2", "univ1",
    ]);
  });
  it("大学4年なら9区分", () => {
    expect(getActivePeriods(4)).toHaveLength(9);
  });
});

describe("getPeakPeriods", () => {
  it("最大値の時期を返す", () => {
    const p = filledProfile();
    p.periods.junior.motivation = 80;
    p.periods.univ1.motivation = 40;
    expect(getPeakPeriods(p).map((e) => e.id)).toEqual(["junior"]);
  });
  it("同値の最大は全件を時系列順で返す", () => {
    const p = filledProfile();
    p.periods.univ2.motivation = 70;
    p.periods.kinder.motivation = 70;
    expect(getPeakPeriods(p).map((e) => e.id)).toEqual(["kinder", "univ2"]);
  });
  it("全時期が同じ値ならピークなし", () => {
    expect(getPeakPeriods(filledProfile())).toEqual([]);
  });
  it("現学年より先の時期は対象外", () => {
    const p = filledProfile();
    p.periods.univ4.motivation = 100;
    p.periods.elementary.motivation = 10;
    expect(getPeakPeriods(p).map((e) => e.id)).toEqual(["elementary"]);
  });
});

describe("getExperienceOptions / isValidRef", () => {
  it("記入済みの経験だけが選択肢になる", () => {
    const p = filledProfile();
    p.periods.junior.bad = "  ";
    const bads = getExperienceOptions(p, "bad").map((o) => o.periodId);
    expect(bads).not.toContain("junior");
    expect(bads).toHaveLength(getActivePeriods(2).length - 1);
  });
  it("学年を下げると範囲外の参照は無効になる", () => {
    const p = filledProfile();
    const ref = { periodId: "univ2" as const, kind: "good" as const };
    expect(isValidRef(p, ref)).toBe(true);
    p.grade = 1;
    expect(isValidRef(p, ref)).toBe(false);
  });
});

describe("validateStep", () => {
  it("basic: ニックネーム必須", () => {
    const p = createInitialProfile();
    expect(validateStep("basic", p)).toHaveLength(1);
    p.nickname = "a";
    expect(validateStep("basic", p)).toHaveLength(0);
  });

  it("history: 各時期で頑張った/失敗のどちらか必須", () => {
    const p = filledProfile();
    expect(validateStep("history", p)).toEqual([]);
    p.periods.high1.good = "";
    expect(validateStep("history", p)).toEqual([]);
    p.periods.high1.bad = "";
    expect(validateStep("history", p)).toHaveLength(1);
  });

  it("traits: 根拠経験・向き合い方の必須チェック", () => {
    const p = filledProfile();
    expect(validateStep("traits", p).length).toBeGreaterThan(0);
    p.strengths = p.strengths.map((s) => ({
      ...s, title: "継続力", experiences: [{ periodId: "junior", kind: "good" }],
    }));
    p.weaknesses = p.weaknesses.map((w) => ({
      ...w, title: "心配性", experiences: [{ periodId: "high2", kind: "bad" }], coping: "",
    }));
    expect(validateStep("traits", p)).toHaveLength(2);
    p.weaknesses = p.weaknesses.map((w) => ({ ...w, coping: "事前準備する" }));
    expect(validateStep("traits", p)).toEqual([]);
  });

  it("traits: 個数が範囲外だとエラー", () => {
    const p = filledProfile();
    p.strengths = [{ id: "x", title: "a", experiences: [{ periodId: "junior", kind: "good" }] }];
    expect(validateStep("traits", p).some((e) => e.includes("2〜3個"))).toBe(true);
  });

  it("featured: 推しは有効な経験のみ", () => {
    const p = filledProfile();
    p.featuredGood = "univ2";
    p.featuredBad = "kinder";
    expect(validateStep("featured", p)).toEqual([]);
    p.grade = 1;
    expect(validateStep("featured", p)).toHaveLength(1);
  });

  it("canReachStep: 前ステップ未通過なら移動不可", () => {
    const p = createInitialProfile();
    expect(canReachStep(0, p)).toBe(true);
    expect(canReachStep(1, p)).toBe(false);
    p.nickname = "a";
    expect(canReachStep(1, p)).toBe(true);
    expect(canReachStep(2, p)).toBe(false);
  });
});

describe("normalizeProfile", () => {
  it("壊れた・古い保存データでも例外なく既定値で補完する", () => {
    const p = normalizeProfile({
      nickname: 1,
      grade: 9,
      periods: { junior: { good: "部活", motivation: "999" }, bogus: {} },
      strengths: [{ title: "継続力", experiences: [{ periodId: "x", kind: "good" }, { periodId: "junior", kind: "good" }] }],
      weaknesses: null,
      featuredGood: "nope",
    });
    expect(p.nickname).toBe("");
    expect(p.grade).toBe(3);
    expect(p.periods.junior).toEqual({ id: "junior", motivation: 100, good: "部活", bad: "", value: "" });
    expect(p.periods.kinder.good).toBe("");
    expect(p.strengths[0].experiences).toEqual([{ periodId: "junior", kind: "good" }]);
    expect(p.weaknesses).toHaveLength(2);
    expect(p.weaknesses[0].coping).toBe("");
    expect(p.featuredGood).toBeNull();
    expect(() => validateStep("traits", p)).not.toThrow();
  });
  it("null でも初期値", () => {
    expect(normalizeProfile(null)).toEqual(createInitialProfile());
  });
});
