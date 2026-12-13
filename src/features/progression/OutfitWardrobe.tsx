"use client";

import React, { useRef, useState } from "react";
import { Download, Lock } from "lucide-react";
import type { LearnerProgress, LevelRankInfo } from "@/types/app";
import StarFoxMascot from "@/components/StarFoxMascot";
import { OUTFITS, isOutfitUnlocked } from "@/components/outfits";
import { downloadAchievementCard } from "@/lib/shareCard";
import {
  EVOLUTION_STAGES,
  getEvolutionStage,
  getNextEvolutionStage,
} from "@/components/evolution";

interface OutfitWardrobeProps {
  progress: LearnerProgress;
  levelInfo: LevelRankInfo;
  onChangeOutfit: (id: string) => void;
}

export const OutfitWardrobe: React.FC<OutfitWardrobeProps> = ({
  progress,
  levelInfo,
  onChangeOutfit,
}) => {
  const previewRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    setBusy(true);
    try {
      await downloadAchievementCard(
        progress,
        levelInfo,
        previewRef.current?.querySelector("svg") ?? null
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="clay-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
            👗 Tủ Đồ Cáo Sao
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Lên Level hoặc mở Rương Kho Báu đủ ngày để mở khoá trang phục mới cho Cáo Sao!
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleDownload()}
          disabled={busy}
          className="clay-btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
        >
          <Download className="h-4 w-4" />
          {busy ? "Đang tạo ảnh..." : "Tải Ảnh Thành Tích"}
        </button>
      </div>

      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <div
          ref={previewRef}
          className="flex shrink-0 flex-col items-center rounded-3xl bg-gradient-to-b from-sky-100 to-amber-50 p-4 dark:from-slate-800 dark:to-slate-900"
        >
          <StarFoxMascot mood="waving" size={140} />
          <p className="mt-1 text-xs font-extrabold text-slate-700 dark:text-slate-200">
            {getEvolutionStage(levelInfo.level).nameVi}
          </p>
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {OUTFITS.find((o) => o.id === progress.outfit)?.nameVi}
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4">
          {OUTFITS.map((o) => {
            const unlocked = isOutfitUnlocked(o.id, levelInfo.level, progress.chestDays ?? 0);
            const equipped = progress.outfit === o.id;
            return (
              <button
                key={o.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onChangeOutfit(o.id)}
                className={`flex flex-col items-center rounded-2xl border-2 p-2 transition ${
                  equipped
                    ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30"
                    : unlocked
                      ? "cursor-pointer border-sky-100 hover:border-sky-300 dark:border-slate-700"
                      : "cursor-not-allowed border-slate-200 opacity-50 grayscale dark:border-slate-800"
                }`}
              >
                <StarFoxMascot mood="happy" size={64} outfit={o.id} className="!animate-none" />
                <span className="mt-1 text-center text-[11px] font-extrabold text-slate-800 dark:text-slate-100">
                  {o.nameVi}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {unlocked ? (equipped ? "Đang mặc" : "Bấm để mặc") : (<><Lock className="h-3 w-3" />{o.hintVi}</>)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {/* Hành trình tiến hoá của Cáo Sao */}
      <div className="mt-6">
        <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
          🌟 Hành Trình Tiến Hoá Của Cáo Sao
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {(() => {
            const next = getNextEvolutionStage(levelInfo.level);
            return next
              ? `Còn ${next.minLevel - levelInfo.level} level nữa để tiến hoá thành ${next.nameVi} (${next.newFeatureVi.toLowerCase()})!`
              : "Cáo Sao đã đạt dạng Huyền Thoại cao nhất. Quá đỉnh!";
          })()}
        </p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {EVOLUTION_STAGES.map((st) => {
            const reached = levelInfo.level >= st.minLevel;
            const current = getEvolutionStage(levelInfo.level).index === st.index;
            return (
              <div
                key={st.index}
                className={`flex w-24 shrink-0 flex-col items-center rounded-2xl border-2 p-2 ${
                  current
                    ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30"
                    : reached
                      ? "border-sky-100 dark:border-slate-700"
                      : "border-slate-200 opacity-45 grayscale dark:border-slate-800"
                }`}
              >
                <StarFoxMascot size={64} level={st.minLevel} className="!animate-none" />
                <span className="mt-1 text-center text-[11px] font-extrabold leading-tight text-slate-800 dark:text-slate-100">
                  {st.nameVi}
                </span>
                <span className="text-[10px] font-bold text-slate-500">Lv.{st.minLevel}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
