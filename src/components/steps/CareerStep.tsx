"use client";

import { useState } from "react";
import { INDUSTRY_OPTIONS, JOB_OPTIONS } from "@/lib/options";
import { useProfileStore } from "@/store/useProfileStore";
import { Button, Card, Label, StepHeader, TextArea, TextInput } from "../ui";

function ChipSelect({
  title,
  presets,
  value,
  onChange,
}: {
  title: string;
  presets: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [custom, setCustom] = useState("");
  const customs = value.filter((v) => !presets.includes(v));
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const addCustom = () => {
    const v = custom.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setCustom("");
  };

  return (
    <Card>
      <p className="mb-3 text-sm font-semibold">
        {title}<span className="ml-1 text-xs font-normal text-bad-600">1つ以上・複数可</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {[...presets, ...customs].map((v) => {
          const on = value.includes(v);
          return (
            <button
              key={v}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(v)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                on ? "border-brand-600 bg-brand-600 font-semibold text-white" : "border-line bg-white hover:border-brand-500"
              }`}
            >
              {on && "✓ "}
              {v}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex gap-2">
        <TextInput
          value={custom}
          maxLength={30}
          placeholder="その他（自由入力）"
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) addCustom();
          }}
        />
        <Button variant="secondary" onClick={addCustom} disabled={!custom.trim()}>
          追加
        </Button>
      </div>
    </Card>
  );
}

export default function CareerStep() {
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);

  return (
    <>
      <StepHeader title="志望業界・職種" description="志望する業界と職種を選び、その理由を書き出しましょう。" />
      <div className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <ChipSelect title="志望業界" presets={INDUSTRY_OPTIONS} value={profile.industries} onChange={(industries) => update({ industries })} />
          <ChipSelect title="志望職種" presets={JOB_OPTIONS} value={profile.jobs} onChange={(jobs) => update({ jobs })} />
        </div>
        <Card>
          <Label htmlFor="career-reason" required>その業界・職種を志望する理由</Label>
          <TextArea
            id="career-reason"
            rows={5}
            value={profile.careerReason}
            placeholder="例：中学の部活で仲間を支える役割にやりがいを感じた経験から、人の成長を支援できる人材業界の営業職を志望しています。"
            onChange={(e) => update({ careerReason: e.target.value })}
          />
        </Card>
      </div>
    </>
  );
}
