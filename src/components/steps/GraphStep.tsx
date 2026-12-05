"use client";

import { useState } from "react";
import { periodLabel } from "@/lib/periods";
import { getChartPoints, getPeakPeriods } from "@/lib/profile";
import type { PeriodId } from "@/lib/types";
import { useProfileStore } from "@/store/useProfileStore";
import MotivationChart from "../MotivationChart";
import { Card, KindBadge, StepHeader } from "../ui";

export default function GraphStep() {
  const profile = useProfileStore((s) => s.profile);
  const peaks = getPeakPeriods(profile);
  const points = getChartPoints(profile);
  const [selected, setSelected] = useState<PeriodId | null>(null);
  const current = selected && points.some((p) => p.id === selected) ? selected : (peaks[0]?.id ?? points[0]?.id ?? null);
  const entry = current ? profile.periods[current] : null;

  return (
    <>
      <StepHeader
        title="モチベーショングラフ"
        description={
          <>
            振り返りの内容から自動で作成しました。点をクリックすると、その時期の経験を確認できます。
            <span className="ml-1 font-semibold text-amber-600">○ 印</span>はモチベーションが最も高かった時期です。
          </>
        }
      />
      <Card>
        <MotivationChart points={points} peakIds={peaks.map((p) => p.id)} selectedId={current} onSelect={setSelected} />
        {/* キーボード・スクリーンリーダーでも時期を選べるように */}
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="時期を選んで詳細を表示">
          {points.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={current === p.id}
              onClick={() => setSelected(p.id)}
              className={`rounded-full border px-3 py-1 text-xs transition focus-visible:ring-2 focus-visible:ring-brand-500 ${
                current === p.id ? "border-brand-600 bg-brand-600 font-semibold text-white" : "border-line bg-white hover:border-brand-500"
              }`}
            >
              {p.label}（{p.value > 0 ? `+${p.value}` : p.value}）
            </button>
          ))}
        </div>
        {peaks.length === 0 && (
          <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
            全時期のモチベーションが同じ値です。「過去の振り返り」で時期ごとの浮き沈みを設定すると、モチベーションが高かった時期がシートに表示されます。
          </p>
        )}
      </Card>
      {entry && (
        <Card className="mt-5">
          <div className="mb-3 flex items-center gap-3">
            <h2 className="text-lg font-bold">{periodLabel(entry.id)}</h2>
            <span className={`text-lg font-bold ${entry.motivation < 0 ? "text-bad-600" : "text-brand-600"}`}>
              {entry.motivation > 0 ? `+${entry.motivation}` : entry.motivation}
            </span>
            {peaks.some((p) => p.id === entry.id) && (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">モチベーション最高</span>
            )}
          </div>
          <dl className="grid gap-4 text-sm md:grid-cols-3">
            <div>
              <dt className="mb-1"><KindBadge kind="good" /></dt>
              <dd className="whitespace-pre-wrap leading-relaxed">{entry.good || "—"}</dd>
            </div>
            <div>
              <dt className="mb-1"><KindBadge kind="bad" /></dt>
              <dd className="whitespace-pre-wrap leading-relaxed">{entry.bad || "—"}</dd>
            </div>
            <div>
              <dt className="mb-1 text-xs font-semibold text-sub">当時大切にしていたこと</dt>
              <dd className="whitespace-pre-wrap leading-relaxed">{entry.value || "—"}</dd>
            </div>
          </dl>
        </Card>
      )}
    </>
  );
}
