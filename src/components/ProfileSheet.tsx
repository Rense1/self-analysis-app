"use client";

import type { ReactNode, Ref } from "react";
import { gradeLabel, periodLabel } from "@/lib/periods";
import {
  experienceText,
  getChartPoints,
  getPeakPeriods,
  isValidRef,
  refLabel,
} from "@/lib/profile";
import type { Profile, Strength } from "@/lib/types";
import MotivationChart from "./MotivationChart";

export const SHEET_WIDTH = 1120;

function Section({ title, accent = "brand", children, className = "" }: { title: string; accent?: "brand" | "good" | "bad" | "amber"; children: ReactNode; className?: string }) {
  const bar = { brand: "bg-brand-600", good: "bg-good-600", bad: "bg-bad-600", amber: "bg-amber-500" }[accent];
  return (
    <section className={`rounded-xl border border-line bg-white p-4 ${className}`}>
      <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-ink">
        <span className={`inline-block h-4 w-1.5 rounded-full ${bar}`} />
        {title}
      </h3>
      {children}
    </section>
  );
}

function Evidence({ profile, item }: { profile: Profile; item: Strength }) {
  const refs = item.experiences.filter((r) => isValidRef(profile, r));
  return (
    <ul className="mt-1 space-y-0.5">
      {refs.map((r) => (
        <li key={`${r.periodId}-${r.kind}`} className="line-clamp-2 text-xs leading-relaxed text-sub">
          <span className="font-semibold text-ink/70">［{refLabel(r)}］</span>
          {experienceText(profile, r)}
        </li>
      ))}
    </ul>
  );
}

function Text({ children }: { children: ReactNode }) {
  return <p className="whitespace-pre-wrap text-sm leading-relaxed">{children || "—"}</p>;
}

export default function ProfileSheet({ profile, ref }: { profile: Profile; ref?: Ref<HTMLDivElement> }) {
  const peaks = getPeakPeriods(profile);
  const good = profile.featuredGood ? profile.periods[profile.featuredGood] : null;
  const bad = profile.featuredBad ? profile.periods[profile.featuredBad] : null;

  return (
    <div ref={ref} style={{ width: SHEET_WIDTH }} className="bg-paper p-8 text-ink">
      {/* ヘッダー */}
      <header className="mb-5 flex items-end justify-between rounded-xl bg-brand-600 px-7 py-5 text-white">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] text-white/70">PROFILE SHEET</p>
          <p className="mt-1 text-3xl font-bold">{profile.nickname || "—"}</p>
        </div>
        <span className="rounded-full bg-white/20 px-4 py-1.5 text-sm font-semibold">{gradeLabel(profile.grade)}</span>
      </header>

      <div className="grid grid-cols-3 gap-4">
        {/* グラフ + モチベ最高時期 */}
        <Section title="モチベーショングラフ" className="col-span-2">
          <MotivationChart points={getChartPoints(profile)} peakIds={peaks.map((p) => p.id)} width={680} height={250} />
        </Section>
        <Section title="モチベーションが高かった時期" accent="amber">
          <div className="space-y-3">
            {peaks.length === 0 && <p className="text-xs text-sub">全時期のモチベーションが同じ値です。</p>}
            {peaks.map((p) => (
              <div key={p.id}>
                <p className="mb-1 text-sm font-bold text-amber-700">
                  {periodLabel(p.id)}（{p.motivation > 0 ? `+${p.motivation}` : p.motivation}）
                </p>
                <p className="line-clamp-3 text-xs leading-relaxed">
                  <span className="font-semibold text-good-600">頑張った/楽しかった：</span>
                  {p.good || "—"}
                </p>
                <p className="mt-0.5 line-clamp-3 text-xs leading-relaxed">
                  <span className="font-semibold text-bad-600">失敗/辛かった：</span>
                  {p.bad || "—"}
                </p>
              </div>
            ))}
          </div>
        </Section>

        {/* 強み・弱み・志望 */}
        <Section title="強み" accent="good">
          <ol className="space-y-2.5">
            {profile.strengths.map((s, i) => (
              <li key={s.id}>
                <p className="text-sm font-bold">{i + 1}. {s.title}</p>
                <Evidence profile={profile} item={s} />
              </li>
            ))}
          </ol>
        </Section>
        <Section title="弱みと向き合い方" accent="bad">
          <ol className="space-y-2.5">
            {profile.weaknesses.map((w, i) => (
              <li key={w.id}>
                <p className="text-sm font-bold">{i + 1}. {w.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  <span className="font-semibold text-brand-600">→ </span>
                  {w.coping}
                </p>
                <Evidence profile={profile} item={w} />
              </li>
            ))}
          </ol>
        </Section>
        <Section title="志望業界・職種">
          <p className="mb-1 text-xs font-semibold text-sub">業界</p>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {profile.industries.map((v) => (
              <span key={v} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{v}</span>
            ))}
          </div>
          <p className="mb-1 text-xs font-semibold text-sub">職種</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {profile.jobs.map((v) => (
              <span key={v} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{v}</span>
            ))}
          </div>
          <p className="mb-1 text-xs font-semibold text-sub">理由</p>
          <p className="whitespace-pre-wrap text-xs leading-relaxed">{profile.careerReason}</p>
        </Section>

        {/* 推し・今大切にしていること */}
        <Section title="推し：頑張ったこと/楽しかったこと" accent="good">
          {good && <p className="mb-1 text-xs font-bold text-good-600">{periodLabel(good.id)}</p>}
          <Text>{good?.good}</Text>
        </Section>
        <Section title="推し：失敗/辛かったこと" accent="bad">
          {bad && <p className="mb-1 text-xs font-bold text-bad-600">{periodLabel(bad.id)}</p>}
          <Text>{bad?.bad}</Text>
        </Section>
        <Section title="今大切にしていること">
          <p className="whitespace-pre-wrap text-base font-bold leading-relaxed text-brand-700">{profile.currentValue || "—"}</p>
        </Section>
      </div>
    </div>
  );
}
