"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { STEPS, blockingStepLabel, canReachStep, validateStep } from "@/lib/profile";
import type { StepId } from "@/lib/types";
import { useHasHydrated, useProfileStore } from "@/store/useProfileStore";
import BasicStep from "./steps/BasicStep";
import CareerStep from "./steps/CareerStep";
import CurrentStep from "./steps/CurrentStep";
import FeaturedStep from "./steps/FeaturedStep";
import GraphStep from "./steps/GraphStep";
import HistoryStep from "./steps/HistoryStep";
import SheetStep from "./steps/SheetStep";
import TraitsStep from "./steps/TraitsStep";
import { Button } from "./ui";

const STEP_COMPONENTS: Record<StepId, ComponentType> = {
  basic: BasicStep,
  history: HistoryStep,
  graph: GraphStep,
  traits: TraitsStep,
  career: CareerStep,
  featured: FeaturedStep,
  current: CurrentStep,
  sheet: SheetStep,
};

export default function Wizard() {
  const hydrated = useHasHydrated();
  const profile = useProfileStore((s) => s.profile);
  const storedIndex = useProfileStore((s) => s.stepIndex);
  const setStep = useProfileStore((s) => s.setStep);
  const reset = useProfileStore((s) => s.reset);
  const [showErrors, setShowErrors] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  // 別タブで編集された内容を取り込む（後勝ちの上書きを防ぐ）
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === useProfileStore.persist.getOptions().name) void useProfileStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  if (!hydrated) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-sub">読み込み中…</div>;
  }

  // 保存されていたステップが、入力の変更で到達不可になっていたら手前に戻す
  let index = Math.min(Math.max(storedIndex, 0), STEPS.length - 1);
  while (index > 0 && !canReachStep(index, profile)) index -= 1;

  const step = STEPS[index];
  const StepComponent = STEP_COMPONENTS[step.id];
  const errors = validateStep(step.id, profile);
  const isLast = index === STEPS.length - 1;

  const goTo = (i: number) => {
    setShowErrors(false);
    setStep(i);
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    if (errors.length > 0) {
      setShowErrors(true);
      // 描画後にエラー一覧へスクロールしてフォーカス
      requestAnimationFrame(() => {
        errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        errorRef.current?.focus({ preventScroll: true });
      });
      return;
    }
    goTo(index + 1);
  };

  const handleReset = () => {
    if (window.confirm("入力した内容をすべて削除して最初からやり直します。よろしいですか？")) {
      reset();
      setShowErrors(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col md:flex-row">
      {/* サイドナビ */}
      <aside className="border-b border-line bg-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex h-full flex-col p-5">
          <p className="text-xs font-semibold tracking-widest text-brand-600">SELF ANALYSIS</p>
          <p className="mt-1 text-lg font-bold">自己分析シート</p>
          <nav className="mt-6 flex-1" aria-label="ステップ">
            <ol className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
              {STEPS.map((s, i) => {
                const reachable = canReachStep(i, profile);
                // 「グラフ」は入力不要なので、通過した後にだけ ✓ を付ける
                const done =
                  reachable &&
                  i < STEPS.length - 1 &&
                  validateStep(s.id, profile).length === 0 &&
                  (s.id !== "graph" || index > i);
                const blocker = reachable ? null : blockingStepLabel(i, profile);
                const active = i === index;
                return (
                  <li key={s.id} className="shrink-0" title={blocker ? `「${blocker}」を完了すると進めます` : undefined}>
                    <button
                      type="button"
                      disabled={!reachable}
                      onClick={() => goTo(i)}
                      aria-current={active ? "step" : undefined}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                        active
                          ? "bg-brand-50 font-bold text-brand-700"
                          : reachable
                            ? "text-ink hover:bg-gray-100"
                            : "cursor-not-allowed text-gray-400"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          active ? "bg-brand-600 text-white" : done ? "bg-good-600 text-white" : "bg-gray-200 text-sub"
                        }`}
                      >
                        {done && !active ? "✓" : i + 1}
                      </span>
                      <span className="whitespace-nowrap">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
          <Button variant="ghost" className="mt-4 hidden justify-start text-xs md:flex" onClick={handleReset}>
            最初からやり直す
          </Button>
        </div>
      </aside>

      {/* メイン */}
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10">
        <p className="mb-2 text-xs font-semibold text-sub">
          STEP {index + 1} / {STEPS.length}
        </p>
        <StepComponent />

        {showErrors && errors.length > 0 && (
          <div ref={errorRef} tabIndex={-1} role="alert" className="mt-6 outline-none rounded-xl border border-bad-600/30 bg-bad-50 p-4 text-sm text-bad-600">
            <p className="mb-1 font-bold">次へ進むには、以下を入力してください</p>
            <ul className="list-inside list-disc space-y-0.5">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex items-center gap-3 border-t border-line pt-6">
          {index > 0 && (
            <Button variant="secondary" onClick={() => goTo(index - 1)}>
              ← 戻る
            </Button>
          )}
          {!isLast && (
            <Button className="ml-auto px-8" onClick={next}>
              {index === STEPS.length - 2 ? "シートを作成 →" : "次へ →"}
            </Button>
          )}
          <Button variant="ghost" className="text-xs md:hidden" onClick={handleReset}>
            最初からやり直す
          </Button>
        </div>
      </main>
    </div>
  );
}
