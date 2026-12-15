"use client";

import React, { useEffect, useState } from "react";
import confetti from "@/lib/effects";
import { ELEMENT_INFO, type PetLine } from "@/data/companions";
import { playChestShakeSound, playMilestoneFanfare, speakEnglishText } from "@/lib/sound";
import { CompanionSprite, EggSprite } from "./CompanionSprite";

/** Lễ nở trứng / tiến hoá: chờ hồi hộp → loé sáng → bạn mới xuất hiện */
export const PetCeremony: React.FC<{
  kind: "hatch" | "evolve";
  line: PetLine;
  toStage: 0 | 1 | 2;
  soundEnabled: boolean;
  onClose: () => void;
  /** Nở trứng: bé đặt tên (null = giữ tên mặc định) */
  onName?: (nickname: string | null) => void;
}> = ({ kind, line, toStage, soundEnabled, onClose, onName }) => {
  const [phase, setPhase] = useState<"build" | "reveal">("build");
  const [name, setName] = useState("");
  const fromStage = (kind === "evolve" ? Math.max(0, toStage - 1) : 0) as 0 | 1 | 2;
  const [vi, en] = line.stages[toStage];

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    playChestShakeSound(soundEnabled);
    const t = window.setTimeout(() => {
      setPhase("reveal");
      playMilestoneFanfare(soundEnabled);
      if (!reduce) {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.55 }, colors: [ELEMENT_INFO[line.element].color, "#facc15", "#ffffff"] });
      }
      window.setTimeout(() => speakEnglishText(en, "en-US", 0.9), 900);
    }, reduce ? 300 : 3200);
    return () => window.clearTimeout(t);
  }, [en, line.element, soundEnabled]);

  return (
    <div role="dialog" aria-modal="true" aria-label={kind === "hatch" ? "Trứng nở" : "Tiến hoá"} className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="clay-card w-full max-w-sm p-6 text-center">
        {phase === "build" ? (
          <>
            <div className="flex justify-center">
              {kind === "hatch" ? (
                <EggSprite progress={1} size={170} />
              ) : (
                <div className="pet-evolving">
                  <CompanionSprite line={line} stage={fromStage} mood="excited" size={170} animate={false} />
                </div>
              )}
            </div>
            <p className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
              {kind === "hatch" ? "Ơ kìa… quả trứng đang rung rinh!" : `Ồ! ${line.stages[fromStage][0]} đang tiến hoá…`}
            </p>
          </>
        ) : (
          <>
            <div className="pet-pop flex justify-center">
              <CompanionSprite line={line} stage={toStage} mood="excited" size={180} />
            </div>
            <p className="text-sm font-extrabold uppercase tracking-wider" style={{ color: ELEMENT_INFO[line.element].color }}>
              {ELEMENT_INFO[line.element].emoji} Hệ {ELEMENT_INFO[line.element].vi} · {ELEMENT_INFO[line.element].en}
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{vi}</h3>
            <p className="text-base font-bold text-sky-700 dark:text-sky-300">{en}</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {kind === "hatch"
                ? `Chào em! Tớ là ${en}. ${line.likesEn} (${line.likesVi}) Từ nay tớ sẽ học cùng em nhé!`
                : `Cảm ơn em đã chăm học mỗi ngày — nhờ vậy tớ mới lớn được thế này!`}
            </p>
            {onName ? (
              <form
                className="mt-4 rounded-2xl bg-sky-50 p-3 text-left dark:bg-slate-800/70"
                onSubmit={(e) => {
                  e.preventDefault();
                  onName(name.trim() || null);
                }}
              >
                <label htmlFor="hatch-name" className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  ✏️ Em muốn gọi bạn ấy là gì?
                </label>
                <input
                  id="hatch-name"
                  value={name}
                  maxLength={20}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={vi}
                  className="mt-1 w-full rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-base font-bold text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                />
                <p className="mt-1 text-[11px] text-slate-500">Bạn ấy sẽ học bài cùng em với cái tên này. Sau này vẫn đổi được.</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="submit" disabled={!name.trim()} className="clay-btn-primary flex-1 px-4 py-2 text-sm">
                    Đặt tên này
                  </button>
                  <button type="button" onClick={() => onName(null)} className="clay-btn-ghost flex-1 px-4 py-2 text-sm text-slate-700 dark:text-slate-200">
                    Giữ tên {vi}
                  </button>
                </div>
              </form>
            ) : (
              <button type="button" onClick={onClose} className="clay-btn-primary mt-4 px-6 py-2.5 text-sm">
                Tuyệt quá!
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PetCeremony;
