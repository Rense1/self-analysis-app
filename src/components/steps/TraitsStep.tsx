"use client";

import { MAX_TRAITS, MIN_TRAITS, hasInvalidRefs, newId } from "@/lib/profile";
import type { Strength, Weakness } from "@/lib/types";
import { useProfileStore } from "@/store/useProfileStore";
import ExperiencePicker from "../ExperiencePicker";
import { Button, Card, Label, StepHeader, TextArea, TextInput } from "../ui";

type Kind = "strength" | "weakness";

function TraitCard({
  kind,
  index,
  item,
  canRemove,
  onChange,
  onRemove,
}: {
  kind: Kind;
  index: number;
  item: Strength | Weakness;
  canRemove: boolean;
  onChange: (patch: Partial<Weakness>) => void;
  onRemove: () => void;
}) {
  const profile = useProfileStore((s) => s.profile);
  const name = kind === "strength" ? "強み" : "弱み";
  const base = `${kind}-${item.id}`;

  return (
    <Card className="space-y-4">
      <div className="flex items-center">
        <h3 className={`text-base font-bold ${kind === "strength" ? "text-good-600" : "text-bad-600"}`}>
          {name} {index + 1}
        </h3>
        {canRemove && (
          <Button variant="danger" className="ml-auto px-2 py-1 text-xs" onClick={onRemove}>
            削除
          </Button>
        )}
      </div>
      <div>
        <Label htmlFor={`${base}-title`} required>{name}</Label>
        <TextInput
          id={`${base}-title`}
          value={item.title}
          placeholder={kind === "strength" ? "例：粘り強く継続できる" : "例：一人で抱え込みがち"}
          onChange={(e) => onChange({ title: e.target.value })}
        />
      </div>
      {kind === "weakness" && (
        <div>
          <Label htmlFor={`${base}-coping`} required>どう向き合っているか</Label>
          <TextArea
            id={`${base}-coping`}
            value={(item as Weakness).coping}
            placeholder="例：困ったら早めに相談するよう、週1回進捗を共有している"
            onChange={(e) => onChange({ coping: e.target.value })}
          />
        </div>
      )}
      <div>
        <p className="mb-1.5 text-sm font-semibold">
          この{name}が表れている経験<span className="ml-1 text-xs font-normal text-bad-600">1つ以上選択</span>
        </p>
        {hasInvalidRefs(profile, item.experiences) && (
          <p className="mb-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-700">
            選択していた経験の一部が対象外になりました（学年変更または記入内容の削除）。必要に応じて選び直してください。
          </p>
        )}
        <ExperiencePicker
          profile={profile}
          value={item.experiences}
          preferKind={kind === "strength" ? "good" : "bad"}
          onChange={(experiences) => onChange({ experiences })}
        />
      </div>
    </Card>
  );
}

function TraitColumn({ kind }: { kind: Kind }) {
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);
  const items: (Strength | Weakness)[] = kind === "strength" ? profile.strengths : profile.weaknesses;
  const name = kind === "strength" ? "強み" : "弱み";

  const save = (next: (Strength | Weakness)[]) =>
    update(kind === "strength" ? { strengths: next as Strength[] } : { weaknesses: next as Weakness[] });

  const add = () => {
    const blank = { id: newId(kind), title: "", experiences: [] };
    save([...items, kind === "weakness" ? { ...blank, coping: "" } : blank]);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">
        {name}
        <span className="ml-2 text-sm font-normal text-sub">{MIN_TRAITS}〜{MAX_TRAITS}個</span>
      </h2>
      {items.map((item, i) => (
        <TraitCard
          key={item.id}
          kind={kind}
          index={i}
          item={item}
          canRemove={items.length > MIN_TRAITS}
          onChange={(patch) => save(items.map((it) => (it.id === item.id ? { ...it, ...patch } : it)))}
          onRemove={() => save(items.filter((it) => it.id !== item.id))}
        />
      ))}
      {items.length < MAX_TRAITS && (
        <Button variant="secondary" className="w-full border-dashed" onClick={add}>
          ＋ {name}を追加
        </Button>
      )}
    </div>
  );
}

export default function TraitsStep() {
  return (
    <>
      <StepHeader
        title="強み・弱み"
        description="強みと弱みを2〜3個ずつ書き出し、それぞれが表れている経験を振り返りの中から選びましょう。弱みは、どう向き合っているかも書きます。"
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <TraitColumn kind="strength" />
        <TraitColumn kind="weakness" />
      </div>
    </>
  );
}
