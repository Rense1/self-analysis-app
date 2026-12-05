"use client";

import { getExperienceOptions, sameRef } from "@/lib/profile";
import type { ExperienceKind, ExperienceRef, Profile } from "@/lib/types";
import { KindBadge } from "./ui";

interface Props {
  profile: Profile;
  value: ExperienceRef[];
  onChange: (next: ExperienceRef[]) => void;
  /** 先に表示する種類（強みなら good、弱みなら bad） */
  preferKind: ExperienceKind;
}

export default function ExperiencePicker({ profile, value, onChange, preferKind }: Props) {
  const order: ExperienceKind[] = preferKind === "good" ? ["good", "bad"] : ["bad", "good"];
  const options = order.flatMap((k) => getExperienceOptions(profile, k));

  if (options.length === 0) {
    return <p className="text-sm text-sub">「過去の振り返り」で経験を記入すると、ここから選べます。</p>;
  }

  const toggle = (ref: ExperienceRef) => {
    const exists = value.some((v) => sameRef(v, ref));
    onChange(exists ? value.filter((v) => !sameRef(v, ref)) : [...value, ref]);
  };

  return (
    <ul className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
      {options.map((o) => {
        const checked = value.some((v) => sameRef(v, o));
        return (
          <li key={`${o.periodId}-${o.kind}`}>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2 text-sm transition ${
                checked ? "border-brand-500 bg-brand-50" : "border-line hover:bg-gray-50"
              }`}
            >
              <input type="checkbox" className="mt-1 accent-brand-600" checked={checked} onChange={() => toggle(o)} />
              <span className="min-w-0 flex-1">
                <span className="mb-0.5 flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{o.periodLabel}</span>
                  <KindBadge kind={o.kind} />
                </span>
                <span className="line-clamp-2 text-sub">{o.text}</span>
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}
