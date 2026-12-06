"use client";

import React, { useEffect } from "react";
import confetti from "canvas-confetti";
import { Award, Sparkles, Volume2, X } from "lucide-react";
import StarFoxMascot from "@/components/StarFoxMascot";
import { getRankTitleForLevel } from "@/features/progression/xpEngine";
import { getQuoteForLevel } from "@/data/encouragements";
import { playVictoryLevelUpSound } from "@/lib/sound";
import { OUTFITS } from "@/components/outfits";
import { getEvolutionStage } from "@/components/evolution";

interface LevelUpModalProps {
  newLevel: number | null;
  prevLevel: number;
  soundEnabled: boolean;
  onClose: () => void;
  learnerGrade?: number;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  newLevel,
  prevLevel,
  soundEnabled,
  onClose,
  learnerGrade,
}) => {
  useEffect(() => {
    if (newLevel === null) return;

    // Phát nhạc chiến thắng Am-thanh-chien-thang.mp3
    playVictoryLevelUpSound(soundEnabled);

    // Bắn pháo giấy ánh sao rực rỡ
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced) {
      confetti({
        particleCount: 95,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#FBBF24", "#38BDF8", "#F59E0B", "#10B981", "#F43F5E"],
      });
    }
  }, [newLevel, soundEnabled]);

  if (newLevel === null) return <></>;

  const rank = getRankTitleForLevel(newLevel);
  const milestoneQuote = getQuoteForLevel(newLevel, learnerGrade);
  const newOutfit = OUTFITS.filter(
    (o) => o.unlockLevel > prevLevel && o.unlockLevel <= newLevel
  ).pop();
  const evolved =
    getEvolutionStage(newLevel).index > getEvolutionStage(prevLevel).index
      ? getEvolutionStage(newLevel)
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-heading"
    >
      <div className="clay-card relative w-full max-w-md overflow-hidden border-amber-400 bg-gradient-to-b from-amber-50 via-white to-sky-50 p-6 text-center dark:from-slate-900 dark:via-slate-900 dark:to-sky-950">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng chúc mừng thăng cấp"
          className="clay-btn-ghost absolute right-4 top-4 p-2 text-slate-600 dark:text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-amber-200 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-amber-950">
          <Sparkles className="h-4 w-4 text-amber-700" />
          <span>Thăng Cấp Thành Công!</span>
        </div>

        <div className="mt-3 flex justify-center">
          <StarFoxMascot mood="celebrating" size={110} />
        </div>

        <h2
          id="level-up-heading"
          className="mt-2 text-3xl font-extrabold text-sky-700 dark:text-amber-300"
        >
          Chạm Mốc Level {newLevel} / 100!
        </h2>

        <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-100/90 px-4 py-2 text-sm font-bold text-amber-950 dark:border-amber-500/50 dark:bg-amber-500/20 dark:text-amber-200">
          <Award className="h-5 w-5 text-amber-600 dark:text-amber-300" />
          <span>Danh hiệu: {rank.titleVi}</span>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {rank.subtitleVi}
        </p>

        {evolved ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-100 to-sky-100 p-3 text-left dark:border-amber-500 dark:from-amber-950/50 dark:to-sky-950/50">
            <StarFoxMascot size={64} level={newLevel} mood="celebrating" />
            <p className="text-sm font-bold text-amber-950 dark:text-amber-100">
              ✨ Cáo Sao đã tiến hoá thành <strong>{evolved.nameVi}</strong>! Mới có: {evolved.newFeatureVi}.
            </p>
          </div>
        ) : null}

        {newOutfit ? (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-violet-300 bg-violet-50 p-3 text-left dark:border-violet-700 dark:bg-violet-950/40">
            <StarFoxMascot size={56} outfit={newOutfit.id} />
            <p className="text-sm font-bold text-violet-900 dark:text-violet-200">
              🎁 Mở khoá trang phục mới: <strong>{newOutfit.nameVi}</strong>! Vào Sổ Tay &amp; Cấp Độ → Tủ Đồ để mặc thử nhé.
            </p>
          </div>
        ) : null}

        <div className="mt-4 rounded-2xl border border-sky-200 bg-white/90 p-3.5 text-left dark:border-slate-700 dark:bg-slate-800/80">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Cuộn Bí Kíp Cấp {newLevel}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">
            “{milestoneQuote.english}”
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            {milestoneQuote.vietnamese}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => playVictoryLevelUpSound(true)}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200"
          >
            <Volume2 className="h-4 w-4 text-amber-600" />
            <span>Nghe lại nhạc chiến thắng</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="clay-btn-gold px-6 py-2.5 text-base"
          >
            Tuyệt vời!
          </button>
        </div>
      </div>
    </div>
  );
};
