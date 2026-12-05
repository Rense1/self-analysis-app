"use client";

import { getActiveEntries } from "@/lib/profile";
import { periodLabel } from "@/lib/periods";
import { useProfileStore } from "@/store/useProfileStore";
import { Card, Label, StepHeader, TextArea } from "../ui";

export default function CurrentStep() {
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);
  const pastValues = getActiveEntries(profile).filter((e) => e.value.trim());

  return (
    <>
      <StepHeader
        title="今大切にしていること"
        description="これまでの振り返りを踏まえて、今のあなたが大切にしていることを書きましょう。"
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <Label htmlFor="current-value" required>今大切にしていること</Label>
          <TextArea
            id="current-value"
            rows={6}
            value={profile.currentValue}
            placeholder="例：周りを巻き込みながら、最後までやり切ること"
            onChange={(e) => update({ currentValue: e.target.value })}
          />
        </Card>
        {pastValues.length > 0 && (
          <Card className="p-5">
            <p className="mb-3 text-sm font-semibold">参考：当時大切にしていたこと</p>
            <ul className="space-y-2 text-sm">
              {pastValues.map((e) => (
                <li key={e.id}>
                  <span className="font-semibold text-brand-600">{periodLabel(e.id)}</span>
                  <span className="ml-2 text-sub">{e.value}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}
