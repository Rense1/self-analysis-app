"use client";

import { toPng } from "html-to-image";
import { useRef, useState } from "react";
import { useProfileStore } from "@/store/useProfileStore";
import ProfileSheet from "../ProfileSheet";
import { Button, StepHeader } from "../ui";

export default function SheetStep() {
  const profile = useProfileStore((s) => s.profile);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  const savePng = async () => {
    if (!sheetRef.current) return;
    setStatus("saving");
    try {
      const dataUrl = await toPng(sheetRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        // 和文はシステムフォントを使うため、Webフォントの埋め込みは不要
        skipFonts: true,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `profile-sheet_${profile.nickname || "noname"}.png`;
      a.click();
      setStatus("idle");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-start gap-4">
        <StepHeader title="プロフィールシート" description="お疲れさまでした！内容を確認して、画像として保存できます。修正したい場合は左のステップから戻れます。" />
        <Button className="ml-auto" onClick={savePng} disabled={status === "saving"}>
          {status === "saving" ? "保存中…" : "画像として保存（PNG）"}
        </Button>
      </div>
      {status === "error" && (
        <p role="alert" className="mb-4 rounded-lg bg-bad-50 px-4 py-2 text-sm text-bad-600">
          画像の保存に失敗しました。時間をおいて再度お試しください。
        </p>
      )}
      <div className="overflow-x-auto rounded-2xl border border-line shadow-sm">
        <ProfileSheet profile={profile} ref={sheetRef} />
      </div>
    </>
  );
}
