"use client";

import React, { useEffect, useRef, useState } from "react";
import { ELEMENT_INFO, PET_LINES, STRONG_VS, findPetLine, petProfile, type PetLine } from "@/data/companions";
import { CompanionSprite, type PetMood } from "@/features/pets/CompanionSprite";
import { vibrate } from "@/lib/effects";

export interface ArenaCompanion {
  line: string;
  stage: number;
  nickname?: string;
}

export interface Fighter {
  label: string;
  companion: ArenaCompanion | null;
}

/** Một lượt đánh: tăng `n` mỗi khi em trả lời một câu */
export interface BattleHit {
  n: number;
  correct: boolean;
}

const clampStage = (s: number): 0 | 1 | 2 => (s >= 2 ? 2 : s <= 0 ? 0 : 1) as 0 | 1 | 2;

/** Bạn tập cho Thử thách hôm nay — đổi theo ngày */
export function sparringPartner(seed: string): ArenaCompanion {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const line = PET_LINES[h % PET_LINES.length];
  return { line: line.id, stage: 1 };
}

function resolve(c: ArenaCompanion | null): { line: PetLine; stage: 0 | 1 | 2; name: string } | null {
  if (!c) return null;
  const line = findPetLine(c.line);
  if (!line) return null;
  const stage = clampStage(c.stage);
  return { line, stage, name: c.nickname || line.stages[stage][0] };
}

/** Sân đấu: hai bạn đồng hành đối mặt nhau, em trả lời đúng thì bạn của em tung chiêu */
export const BattleStage: React.FC<{
  me: Fighter;
  foe: Fighter;
  hit: BattleHit | null;
}> = ({ me, foe, hit }) => {
  const mine = resolve(me.companion);
  const theirs = resolve(foe.companion);
  const [myMood, setMyMood] = useState<PetMood>("fierce");
  const [foeMood, setFoeMood] = useState<PetMood>("fierce");
  const [caption, setCaption] = useState<string>("");
  const [shake, setShake] = useState(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!hit) {
      setCaption(mine ? `${mine.name} vào thế thủ! Trả lời đúng để tung chiêu nhé!` : "Trả lời đúng để ghi điểm nhé!");
      return;
    }
    window.clearTimeout(timer.current);
    if (hit.correct) {
      setMyMood("attack");
      setFoeMood("dizzy");
      setShake((k) => k + 1);
      vibrate(40);
      if (mine) {
        const p = petProfile(mine.line);
        setCaption(`💥 ${mine.name} tung chiêu ${p.moveVi} (${p.moveEn})!`);
      } else setCaption("💥 Chính xác!");
    } else {
      setMyMood("dizzy");
      setFoeMood("fierce");
      setCaption(mine ? `💫 ${mine.name} hơi choáng — câu sau gỡ lại nào!` : "💫 Chưa đúng — câu sau gỡ lại nào!");
    }
    timer.current = window.setTimeout(() => {
      setMyMood("fierce");
      setFoeMood("fierce");
    }, 1400);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hit?.n]);

  const edge =
    mine && theirs && STRONG_VS[mine.line.element].vs.includes(theirs.line.element)
      ? `✨ Hệ ${ELEMENT_INFO[mine.line.element].vi} có lợi thế trước hệ ${ELEMENT_INFO[theirs.line.element].vi}!`
      : mine && theirs && STRONG_VS[theirs.line.element].vs.includes(mine.line.element)
        ? `🛡️ Đối thủ hệ ${ELEMENT_INFO[theirs.line.element].vi} có lợi thế — cố lên, kiến thức mới quyết định!`
        : null;

  const bg = mine ? ELEMENT_INFO[mine.line.element].color : "#8b5cf6";
  const bg2 = theirs ? ELEMENT_INFO[theirs.line.element].color : "#64748b";

  return (
    <div
      className="mb-4 overflow-hidden rounded-3xl border-2 border-slate-200 dark:border-slate-700"
      style={{ background: `linear-gradient(100deg, ${bg}26 0%, transparent 45%, transparent 55%, ${bg2}26 100%)` }}
    >
      <div className="relative flex items-end justify-between px-2 pt-2 sm:px-6">
        <FighterView key={`me-${shake}`} fighter={me} data={mine} mood={myMood} side="left" />
        <div className="mb-10 flex flex-col items-center">
          <span className="text-3xl font-black italic text-rose-500 drop-shadow sm:text-4xl">VS</span>
        </div>
        <FighterView fighter={foe} data={theirs} mood={foeMood} side="right" />
        {/* mặt sân */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-slate-900/10 to-transparent" />
      </div>
      <div className="min-h-[2.5rem] bg-white/70 px-3 py-2 text-center text-sm font-extrabold text-slate-800 dark:bg-slate-900/60 dark:text-slate-100" aria-live="polite">
        {caption}
        {edge && !hit ? <span className="block text-xs font-bold text-slate-500">{edge} (chỉ để vui thôi)</span> : null}
      </div>
    </div>
  );
};

const FighterView: React.FC<{
  fighter: Fighter;
  data: ReturnType<typeof resolve>;
  mood: PetMood;
  side: "left" | "right";
}> = ({ fighter, data, mood, side }) => (
  <div className="flex w-[42%] flex-col items-center">
    {data ? (
      <div style={side === "right" ? { transform: "scaleX(-1)" } : undefined}>
        <CompanionSprite key={mood} line={data.line} stage={data.stage} mood={mood} size={120} />
      </div>
    ) : (
      <div className="flex h-[120px] items-center justify-center text-5xl" aria-hidden="true">
        🥚
      </div>
    )}
    <p className="max-w-full truncate text-center text-xs font-extrabold text-slate-800 dark:text-slate-100">{fighter.label}</p>
    <p className="max-w-full truncate text-center text-[11px] font-bold text-slate-500">
      {data ? `${ELEMENT_INFO[data.line.element].emoji} ${data.name}` : "Trứng đang ấp"}
    </p>
  </div>
);

export default BattleStage;
