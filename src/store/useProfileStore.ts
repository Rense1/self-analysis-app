"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createInitialProfile, normalizeProfile } from "@/lib/profile";
import type { PeriodEntry, PeriodId, Profile } from "@/lib/types";

interface ProfileState {
  profile: Profile;
  stepIndex: number;
  setStep: (index: number) => void;
  update: (patch: Partial<Profile>) => void;
  updatePeriod: (id: PeriodId, patch: Partial<PeriodEntry>) => void;
  reset: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: createInitialProfile(),
      stepIndex: 0,
      setStep: (index) => set({ stepIndex: index }),
      update: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      updatePeriod: (id, patch) =>
        set((s) => ({
          profile: {
            ...s.profile,
            periods: {
              ...s.profile.periods,
              [id]: { ...s.profile.periods[id], ...patch },
            },
          },
        })),
      reset: () => set({ profile: createInitialProfile(), stepIndex: 0 }),
    }),
    {
      name: "hima-app-profile",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // 保存データに欠けている項目は初期値で補う（将来の項目追加にも耐える）
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ProfileState>;
        return {
          ...current,
          stepIndex: typeof p.stepIndex === "number" ? p.stepIndex : 0,
          profile: normalizeProfile(p.profile),
        };
      },
    },
  ),
);

function subscribeHydration(cb: () => void) {
  return useProfileStore.persist.onFinishHydration(cb);
}

/** localStorage からの復元が終わるまで false（SSRとの不一致を防ぐ） */
export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    subscribeHydration,
    () => useProfileStore.persist.hasHydrated(),
    () => false,
  );
}
