"use client";

import { GRADES } from "@/lib/periods";
import { useProfileStore } from "@/store/useProfileStore";
import { Card, Label, StepHeader, TextInput } from "../ui";

export default function BasicStep() {
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);

  return (
    <>
      <StepHeader
        title="基本情報"
        description="プロフィールシートに載せるニックネームと、現在の学年を教えてください。学年によって振り返る時期が決まります。"
      />
      <Card className="space-y-6">
        <div>
          <Label htmlFor="nickname" required>ニックネーム</Label>
          <TextInput
            id="nickname"
            value={profile.nickname}
            placeholder="例：たろう"
            onChange={(e) => update({ nickname: e.target.value })}
          />
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">現在の学年</legend>
          <div className="flex flex-wrap gap-2">
            {GRADES.map((g) => (
              <label
                key={g.value}
                className={`cursor-pointer rounded-lg border px-5 py-2 text-sm font-semibold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 has-[:focus-visible]:ring-offset-2 ${
                  profile.grade === g.value
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-line bg-white hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="grade"
                  className="sr-only"
                  checked={profile.grade === g.value}
                  onChange={() => update({ grade: g.value })}
                />
                {g.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-sub">
            幼稚園 → 小学校 → 中学校 → 高校前半 → 高校後半 → 大学1年〜{GRADES.find((g) => g.value === profile.grade)?.label} を振り返ります。
          </p>
          <p className="mt-1 text-xs text-sub">
            ※ 学年を変えると振り返る時期が変わります。新しく増えた時期は記入が必要になり、対象外になった時期の経験を選んでいた項目は選び直しが必要です。
          </p>
        </fieldset>
      </Card>
    </>
  );
}
