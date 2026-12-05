"use client";

import { getExperienceOptions, isValidRef } from "@/lib/profile";
import type { ExperienceKind, PeriodId } from "@/lib/types";
import { useProfileStore } from "@/store/useProfileStore";
import { Card, KindBadge, StepHeader } from "../ui";

function FeaturedColumn({ kind }: { kind: ExperienceKind }) {
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);
  const options = getExperienceOptions(profile, kind);
  const selected = kind === "good" ? profile.featuredGood : profile.featuredBad;
  const select = (id: PeriodId) => update(kind === "good" ? { featuredGood: id } : { featuredBad: id });

  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <KindBadge kind={kind} />
        <span className="text-sm font-semibold">の推しを1つ</span>
      </div>
      {selected && !isValidRef(profile, { periodId: selected, kind }) && (
        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-700">
          選んでいた経験が対象外になりました。もう一度選んでください。
        </p>
      )}
      {options.length === 0 ? (
        <p className="text-sm text-sub">記入済みの経験がありません。「過去の振り返り」で記入してください。</p>
      ) : (
        <ul className="space-y-2">
          {options.map((o) => {
            const on = selected === o.periodId;
            return (
              <li key={o.periodId}>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${
                    on ? "border-brand-500 bg-brand-50" : "border-line hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`featured-${kind}`}
                    className="mt-1 accent-brand-600"
                    checked={on}
                    onChange={() => select(o.periodId)}
                  />
                  <span>
                    <span className="block font-semibold">{o.periodLabel}</span>
                    <span className="whitespace-pre-wrap text-sub">{o.text}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default function FeaturedStep() {
  return (
    <>
      <StepHeader
        title="推しエピソード"
        description="「頑張ったこと/楽しかったこと」と「失敗/辛かったこと」から、一番伝えたいものをそれぞれ1つ選びましょう。"
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <FeaturedColumn kind="good" />
        <FeaturedColumn kind="bad" />
      </div>
    </>
  );
}
