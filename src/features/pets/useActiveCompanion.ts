"use client";

import { useCallback, useEffect, useState } from "react";
import { findPetLine, type PetLine } from "@/data/companions";
import { familyApi, type FamilySession } from "@/lib/familyClient";
import { PETS_CHANGED_EVENT, shownStage, type Companion, type PetState } from "@/lib/pets";

export interface ActiveCompanion {
  companion: Companion;
  line: PetLine;
  stage: 0 | 1 | 2;
  /** Tên bé đặt, hoặc tên mặc định của dạng đang hiển thị (vd "Rồng Bánh Mì") */
  name: string;
  gear?: { hat?: string; held?: string };
}

/** Bạn đồng hành đang đi cùng bé (null khi chưa đăng nhập / trứng chưa nở) */
export function useActiveCompanion(session: FamilySession | null): { pets: PetState | null; active: ActiveCompanion | null } {
  const [pets, setPets] = useState<PetState | null>(null);

  const refresh = useCallback(async () => {
    if (!session) {
      setPets(null);
      return;
    }
    try {
      const res = await familyApi<{ pets: PetState }>("petState", { token: session.token });
      setPets(res.pets);
    } catch {
      // Mất mạng thì giữ như cũ
    }
  }, [session]);

  useEffect(() => {
    void refresh();
    const onChanged = () => void refresh();
    window.addEventListener(PETS_CHANGED_EVENT, onChanged);
    return () => window.removeEventListener(PETS_CHANGED_EVENT, onChanged);
  }, [refresh]);

  const c = pets ? pets.companions.find((x) => x.id === pets.activeId) ?? pets.companions[0] : undefined;
  const line = c ? findPetLine(c.line) : undefined;
  if (!c || !line) return { pets, active: null };
  const stage = shownStage(c);
  return { pets, active: { companion: c, line, stage, name: c.nickname || line.stages[stage][0], gear: pets?.gear?.[c.id] } };
}
