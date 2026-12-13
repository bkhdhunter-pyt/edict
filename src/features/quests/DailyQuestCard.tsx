"use client";

import React from "react";
import { CheckCircle2, Gift, Snowflake, Sparkles, Volume2 } from "lucide-react";
import type { LearnerProgress } from "@/types/app";
import { speakEnglishText } from "@/lib/sound";
import { getTodayIso } from "@/lib/storage";
import {
  CHEST_XP,
  MAX_STREAK_FREEZES,
  QUEST_TARGETS,
  WORD_OF_DAY_XP,
  ensureToday,
  getWordOfDay,
  isAllQuestsDone,
} from "./dailyQuest";

interface DailyQuestCardProps {
  progress: LearnerProgress;
  onOpenWordOfDay: () => void;
  onClaimChest: () => void;
  onGoTo: (tab: "dictionary" | "flashcards" | "games") => void;
  learnerGrade?: number;
}

export const DailyQuestCard: React.FC<DailyQuestCardProps> = ({
  progress,
  onOpenWordOfDay,
  onClaimChest,
  onGoTo,
  learnerGrade,
}) => {
  const quest = ensureToday(progress.dailyQuest);
  const wordOfDay = getWordOfDay(undefined, learnerGrade);
  const allDone = isAllQuestsDone(quest);
  const freezeUsedToday = progress.lastFreezeUsedDate === getTodayIso();

  const items: Array<{
    label: string;
    value: number;
    target: number;
    tab: "dictionary" | "flashcards" | "games";
  }> = [
    { label: "Tra từ mới", value: quest.lookups, target: QUEST_TARGETS.lookups, tab: "dictionary" },
    { label: "Ôn thẻ Flashcard", value: quest.flashcards, target: QUEST_TARGETS.flashcards, tab: "flashcards" },
    { label: "Thắng 1 Mini-Game", value: quest.games, target: QUEST_TARGETS.games, tab: "games" },
  ];

  return (
    <section
      aria-label="Nhiệm vụ hôm nay"
      className="grid gap-4 lg:grid-cols-[1.4fr_1fr]"
    >
      {/* Nhiệm vụ hằng ngày */}
      <div className="clay-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            🎯 Nhiệm Vụ Hôm Nay
          </h2>
          <span
            title="Băng Giữ Lửa tự bảo vệ chuỗi ngày học nếu em lỡ quên học 1 ngày"
            className="inline-flex items-center gap-1 rounded-full border-2 border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-extrabold text-cyan-800 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-200"
          >
            <Snowflake className="h-3.5 w-3.5" />
            Băng Giữ Lửa: {progress.streakFreezes}/{MAX_STREAK_FREEZES}
          </span>
        </div>

        {freezeUsedToday ? (
          <p className="mt-2 rounded-xl bg-cyan-50 px-3 py-2 text-xs font-bold text-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-200">
            ❄️ Hôm trước em lỡ quên học, Băng Giữ Lửa đã giữ chuỗi {progress.streakDays} ngày cho em!
          </p>
        ) : null}

        <ul className="mt-3 space-y-2">
          {items.map((it) => {
            const done = it.value >= it.target;
            const pct = Math.min(100, Math.round((it.value / it.target) * 100));
            return (
              <li key={it.label}>
                <button
                  type="button"
                  onClick={() => onGoTo(it.tab)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-sky-50 dark:hover:bg-slate-800"
                >
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  ) : (
                    <span className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300 dark:border-slate-600" />
                  )}
                  <span className="w-36 shrink-0 text-sm font-bold text-slate-800 dark:text-slate-100">
                    {it.label}
                  </span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <span
                      className={`block h-full rounded-full ${done ? "bg-emerald-500" : "bg-sky-500"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="w-10 text-right text-xs font-extrabold text-slate-600 dark:text-slate-300">
                    {Math.min(it.value, it.target)}/{it.target}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          disabled={!allDone || quest.chestClaimed}
          onClick={onClaimChest}
          className={`mt-3 inline-flex w-full items-center justify-center gap-2 py-2.5 text-sm ${
            allDone && !quest.chestClaimed
              ? "clay-btn-gold animate-pulse"
              : "clay-btn-ghost cursor-not-allowed text-slate-500 opacity-80 dark:text-slate-400"
          }`}
        >
          <Gift className="h-4 w-4" />
          {quest.chestClaimed
            ? "Đã mở rương hôm nay — hẹn gặp em ngày mai!"
            : allDone
              ? `Mở Rương Kho Báu (1–5 🪙 · +${CHEST_XP} XP · 1 Băng Giữ Lửa)`
              : "Hoàn thành 3 nhiệm vụ để mở Rương Kho Báu"}
        </button>
      </div>

      {/* Từ của ngày */}
      <div className="clay-card flex flex-col justify-between bg-gradient-to-br from-amber-50 to-sky-50 p-4 sm:p-5 dark:from-slate-900 dark:to-sky-950">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            ⭐ Từ Của Ngày
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-3xl font-extrabold text-sky-700 dark:text-sky-300">
              {wordOfDay.emoji && <span className="mr-1.5" aria-hidden="true">{wordOfDay.emoji}</span>}
              {wordOfDay.word}
            </span>
            <button
              type="button"
              onClick={() => speakEnglishText(wordOfDay.word, "en-US", 0.85)}
              aria-label={`Nghe phát âm từ ${wordOfDay.word}`}
              className="cursor-pointer rounded-lg p-1.5 text-sky-600 hover:bg-sky-100 dark:text-sky-400 dark:hover:bg-slate-800"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {wordOfDay.ipaUk} · <em>{wordOfDay.partOfSpeech}</em>
          </p>
          <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
            {wordOfDay.meaningVi}
          </p>
          {wordOfDay.examples[0] ? (
            <p className="mt-1 text-xs italic text-slate-600 dark:text-slate-300">
              “{wordOfDay.examples[0].en}”
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onOpenWordOfDay}
          className={`mt-3 inline-flex items-center justify-center gap-1.5 py-2.5 text-sm ${
            quest.wordOfDayDone ? "clay-btn-ghost text-slate-700 dark:text-slate-200" : "clay-btn-primary"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          {quest.wordOfDayDone
            ? "Xem lại từ của ngày"
            : `Học từ này (+${WORD_OF_DAY_XP} XP)`}
        </button>
      </div>
    </section>
  );
};
