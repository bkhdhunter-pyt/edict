"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, X } from "lucide-react";
import {
  ELEMENT_INFO,
  ELEMENT_ROLE_VI,
  METAL_CARE_VI,
  RARITY_VI,
  STAGE_VI,
  STAT_VI,
  STRONG_VS,
  petProfile,
  petStats,
  type PetLine,
} from "@/data/companions";
import { playUiTone, speakEnglishText } from "@/lib/sound";
import { vibrate } from "@/lib/effects";
import { CompanionSprite, type PetMood } from "./CompanionSprite";

/** Chuỗi ra đòn: thế thủ → tung chiêu → chiến thắng → nghỉ */
export function useAttackCombo(soundEnabled: boolean) {
  const [mood, setMood] = useState<PetMood>("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const play = (line: PetLine, speak = true) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    const { moveEn } = petProfile(line);
    setMood("fierce");
    playUiTone("flip", soundEnabled);
    timers.current = [
      window.setTimeout(() => {
        setMood("attack");
        vibrate(60);
        playUiTone("flip", soundEnabled);
        if (speak && soundEnabled) speakEnglishText(moveEn, "en-US", 0.95);
      }, 700),
      window.setTimeout(() => setMood("victory"), 2100),
      window.setTimeout(() => setMood("idle"), 4300),
    ];
  };
  return { mood, setMood, play };
}

const STAT_COLOR = { power: "#ef4444", speed: "#0ea5e9", guard: "#a16207", smart: "#8b5cf6" } as const;

export const PetProfileCard: React.FC<{
  line: PetLine;
  stage: 0 | 1 | 2;
  /** Dạng cao nhất em đã gặp (để mở khoá hồ sơ các dạng) */
  maxSeenStage: number;
  nickname?: string;
  soundEnabled: boolean;
  onClose: () => void;
}> = ({ line, stage: initialStage, maxSeenStage, nickname, soundEnabled, onClose }) => {
  const [stage, setStage] = useState<0 | 1 | 2>(initialStage);
  const { mood, setMood, play } = useAttackCombo(soundEnabled);
  const el = ELEMENT_INFO[line.element];
  const prof = petProfile(line);
  const stats = petStats(line, stage);
  const strong = STRONG_VS[line.element];
  const [vi, en] = line.stages[stage];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const poses: { mood: PetMood; label: string }[] = [
    { mood: "fierce", label: "😤 Thế thủ" },
    { mood: "victory", label: "🏆 Chiến thắng" },
    { mood: "dizzy", label: "💫 Trúng đòn" },
    { mood: "happy", label: "😄 Vui vẻ" },
    { mood: "sleepy", label: "😴 Buồn ngủ" },
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/60 p-2 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={`Hồ sơ ${vi}`} onClick={onClose}>
      <div className="clay-card max-h-[92vh] w-full max-w-2xl overflow-y-auto p-4 sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: el.color }}>
              📋 Hồ sơ Bạn Đồng Hành
            </p>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {nickname && stage === initialStage ? `${nickname} · ` : ""}
              {vi}
            </h3>
            <p className="flex items-center gap-1.5 text-sm font-bold text-sky-700 dark:text-sky-300">
              {en}
              <button type="button" aria-label="Nghe tên tiếng Anh" onClick={() => speakEnglishText(en, "en-US", 0.9)} className="rounded p-0.5 hover:bg-sky-100">
                <Volume2 className="h-4 w-4" />
              </button>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng hồ sơ" className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 grid gap-4 sm:grid-cols-[220px_1fr]">
          {/* Sân tập */}
          <div className="flex flex-col items-center rounded-3xl p-3" style={{ background: `linear-gradient(180deg, ${el.color}22, ${el.color}08)` }}>
            <div className="flex h-[190px] items-center justify-center">
              <CompanionSprite key={`${stage}-${mood}`} line={line} stage={stage} mood={mood} size={170} />
            </div>
            <button type="button" onClick={() => play(line)} className="clay-btn-primary mt-1 w-full px-3 py-2 text-sm">
              ⚔️ Tung chiêu {prof.moveVi}!
            </button>
            <div className="mt-2 flex flex-wrap justify-center gap-1">
              {poses.map((p) => (
                <button
                  key={p.mood}
                  type="button"
                  onClick={() => setMood(p.mood)}
                  className={`rounded-full px-2 py-1 text-[11px] font-bold ${mood === p.mood ? "bg-slate-800 text-white" : "bg-white/80 text-slate-700 hover:bg-white dark:bg-slate-800 dark:text-slate-200"}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Thông tin */}
          <div className="min-w-0 space-y-3 text-sm">
            <p className="flex flex-wrap gap-1.5 text-xs font-bold">
              <span className="rounded-full px-2 py-0.5 text-white" style={{ background: el.color }}>
                {el.emoji} Hệ {el.vi} · {el.en}
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">{STAGE_VI[stage]}</span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">{RARITY_VI[line.rarity]}</span>
              {prof.persona ? (
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-white">🤖 {prof.persona.kindVi}</span>
              ) : null}
            </p>

            {prof.legendVi ? (
              <p className="rounded-2xl bg-gradient-to-r from-amber-100 to-fuchsia-100 p-3 font-semibold text-amber-950">
                👑 Bộ Tứ Linh Thú Siêu Hiếm — {prof.legendVi}
              </p>
            ) : null}

            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
              {prof.persona ? (
                <>
                  <p className="text-xs font-extrabold text-slate-600 dark:text-slate-300">🌟 {prof.persona.titleVi}</p>
                  <p className="text-slate-700 dark:text-slate-200">
                    <span className="font-bold">Tính cách: </span>
                    {prof.persona.traitVi}
                  </p>
                </>
              ) : null}
              <p className={`${prof.persona ? "mt-1 " : ""}text-slate-700 dark:text-slate-200`}>
                <span className="font-bold">Cấp {stage + 1} · {line.stages[stage][0]}: </span>
                {prof.looksVi[stage] || prof.persona?.stagesVi[stage]}
              </p>
            </div>

            {prof.skillVi ? (
              <div className="rounded-2xl bg-amber-50 p-3 dark:bg-amber-950/30">
                <p className="text-xs font-extrabold text-amber-800 dark:text-amber-300">🧭 Kỹ năng phiêu lưu</p>
                <p className="text-slate-800 dark:text-slate-100">{prof.skillVi}</p>
                <p className="mt-1 text-xs text-slate-500">Cả hệ {el.vi}: {ELEMENT_ROLE_VI[line.element]}.</p>
                {line.element === "metal" ? <p className="mt-1 text-xs text-slate-500">🔧 Tiến hoá: {METAL_CARE_VI}.</p> : null}
              </div>
            ) : null}

            <div className="rounded-2xl bg-rose-50 p-3 dark:bg-rose-950/30">
              <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">⚡ Tuyệt chiêu</p>
              <p className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                {prof.moveVi} <span className="text-sky-700 dark:text-sky-300">· {prof.moveEn}</span>
                <button type="button" aria-label="Nghe tên tuyệt chiêu" onClick={() => speakEnglishText(prof.moveEn, "en-US", 0.9)} className="rounded p-0.5 hover:bg-rose-100">
                  <Volume2 className="h-4 w-4" />
                </button>
              </p>
            </div>

            <div className="space-y-1.5">
              {(Object.keys(STAT_VI) as (keyof typeof STAT_VI)[]).map((k) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="w-20 shrink-0 text-xs font-bold text-slate-600 dark:text-slate-300">{STAT_VI[k]}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${stats[k]}%`, background: STAT_COLOR[k] }} />
                  </div>
                  <span className="w-7 text-right text-xs font-extrabold text-slate-700 dark:text-slate-200">{stats[k]}</span>
                </div>
              ))}
              <p className="text-xs font-semibold text-slate-500">
                📏 Cao khoảng {stats.heightCm} cm · ⚖️ Nặng khoảng {stats.weightKg.toLocaleString("vi-VN")} kg
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50 p-3 dark:bg-emerald-950/30">
              <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">💪 Có lợi thế trước</p>
              <p className="font-bold text-slate-800 dark:text-slate-100">
                {strong.vs.map((v) => `${ELEMENT_INFO[v].emoji} ${ELEMENT_INFO[v].vi}`).join("  ·  ")}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{strong.whyVi}</p>
            </div>

            <p className="text-slate-700 dark:text-slate-200">
              💬 &quot;{line.likesEn}&quot; <span className="text-slate-500">— {line.likesVi}</span>
            </p>
            {prof.factVi ? (
              <p className="rounded-2xl bg-sky-50 p-3 text-slate-700 dark:bg-sky-950/30 dark:text-slate-200">
                <span className="font-extrabold">🔎 Em có biết? </span>
                {prof.factVi}
              </p>
            ) : null}
          </div>
        </div>

        {/* 3 dạng tiến hoá */}
        <div className="mt-4">
          <p className="text-xs font-extrabold text-slate-600 dark:text-slate-300">Các dạng tiến hoá</p>
          <div className="mt-1 flex items-center justify-center gap-1 sm:gap-3">
            {([0, 1, 2] as const).map((st) => {
              const known = st <= maxSeenStage;
              return (
                <React.Fragment key={st}>
                  {st > 0 ? <span className="text-lg text-slate-400">→</span> : null}
                  <button
                    type="button"
                    disabled={!known}
                    onClick={() => {
                      setStage(st);
                      setMood("idle");
                    }}
                    className={`flex flex-col items-center rounded-2xl border-2 p-1 ${st === stage ? "border-sky-400 bg-sky-50 dark:bg-sky-950/30" : "border-transparent"}`}
                  >
                    <CompanionSprite line={line} stage={st} size={68} silhouette={!known} animate={false} />
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{known ? line.stages[st][1] : "???"}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Chỉ số và lợi thế hệ chỉ để vui khi tìm hiểu — điểm thi đấu vẫn tính bằng số câu trả lời đúng của em.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PetProfileCard;
