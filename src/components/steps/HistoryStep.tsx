"use client";

import { useState } from "react";
import { MOTIVATION_MAX, MOTIVATION_MIN } from "@/lib/periods";
import { getActivePeriods, getChartPoints } from "@/lib/profile";
import type { PeriodEntry } from "@/lib/types";
import { useProfileStore } from "@/store/useProfileStore";
import MotivationChart from "../MotivationChart";
import { Card, Label, StepHeader, TextArea } from "../ui";

function clamp(v: number) {
  return Math.max(MOTIVATION_MIN, Math.min(MOTIVATION_MAX, Math.round(v)));
}

function MotivationInput({ value, onChange, id, name }: { value: number; onChange: (v: number) => void; id: string; name: string }) {
  // 入力途中（"-" など）を許すため、編集中だけ文字列で保持する
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null) {
      const n = Number(draft);
      if (draft.trim() !== "" && Number.isFinite(n)) onChange(clamp(n));
      setDraft(null);
    }
  };
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-sub">{MOTIVATION_MIN}</span>
      <input
        id={id}
        type="range"
        min={MOTIVATION_MIN}
        max={MOTIVATION_MAX}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1"
        aria-label={`${name}のモチベーション`}
      />
      <span className="text-xs text-sub">+{MOTIVATION_MAX}</span>
      <input
        type="number"
        min={MOTIVATION_MIN}
        max={MOTIVATION_MAX}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className={`w-20 rounded-lg border border-line px-2 py-1 text-right text-sm font-bold ${value < 0 ? "text-bad-600" : "text-brand-600"}`}
        aria-label={`${name}のモチベーション数値`}
      />
    </div>
  );
}

function PeriodCard({ label, entry, index }: { label: string; entry: PeriodEntry; index: number }) {
  const updatePeriod = useProfileStore((s) => s.updatePeriod);
  const filled = entry.good.trim() !== "" || entry.bad.trim() !== "";
  const set = (patch: Partial<PeriodEntry>) => updatePeriod(entry.id, patch);
  const base = `p-${entry.id}`;

  return (
    <Card>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-600">
          {index + 1}
        </span>
        <h2 className="text-lg font-bold">{label}</h2>
        <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${filled ? "bg-good-50 text-good-600" : "bg-gray-100 text-sub"}`}>
          {filled ? "記入済み" : "未記入"}
        </span>
      </div>
      <div className="space-y-4">
        <div>
          <Label htmlFor={`${base}-m`}>モチベーション</Label>
          <MotivationInput id={`${base}-m`} name={label} value={entry.motivation} onChange={(v) => set({ motivation: v })} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor={`${base}-good`}>頑張ったこと/楽しかったこと</Label>
            <TextArea id={`${base}-good`} value={entry.good} placeholder="例：サッカー部でレギュラーを目指して毎朝自主練した" onChange={(e) => set({ good: e.target.value })} />
          </div>
          <div>
            <Label htmlFor={`${base}-bad`}>失敗/辛かったこと</Label>
            <TextArea id={`${base}-bad`} value={entry.bad} placeholder="例：大事な試合でミスをして負けてしまった" onChange={(e) => set({ bad: e.target.value })} />
          </div>
        </div>
        <div>
          <Label htmlFor={`${base}-value`}>当時大切にしていたこと</Label>
          <TextArea id={`${base}-value`} rows={2} value={entry.value} placeholder="例：仲間との約束を守ること" onChange={(e) => set({ value: e.target.value })} />
        </div>
      </div>
    </Card>
  );
}

export default function HistoryStep() {
  const profile = useProfileStore((s) => s.profile);
  const periods = getActivePeriods(profile.grade);

  return (
    <>
      <StepHeader
        title="過去の振り返り"
        description="各時期のモチベーション（-100〜+100）と、そのときの経験を書き出しましょう。各時期で「頑張ったこと」か「失敗」の少なくとも一方は記入してください。"
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          {periods.map((p, i) => (
            <PeriodCard key={p.id} label={p.label} entry={profile.periods[p.id]} index={i} />
          ))}
        </div>
        <aside className="hidden xl:block">
          <div className="sticky top-6">
            <Card className="p-4">
              <p className="mb-2 text-sm font-semibold">グラフプレビュー</p>
              <MotivationChart
                width={420}
                height={260}
                points={getChartPoints(profile, true)}
              />
            </Card>
          </div>
        </aside>
      </div>
    </>
  );
}
