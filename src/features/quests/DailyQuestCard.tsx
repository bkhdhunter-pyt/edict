"use client";
import { EXPLORE_XP, THEME_INFO, todayPlan } from "@/data/explore";

import React from "react";
import { CheckCircle2, Gift, Snowflake, Sparkles, Volume2 } from "lucide-react";
import type { LearnerProgress } from "@/types/app";
import { speakEnglishText } from "@/lib/sound";
import { getTodayIso } from "@/lib/storage";
import { WEEKLY_COINS, WEEKLY_DAYS_NEEDED, WEEKLY_XP } from "@/lib/rewards";
import {
  CHEST_QUESTS_NEEDED,
  CHEST_XP,
  MAX_STREAK_FREEZES,
  QUESTS,
  WORD_OF_DAY_XP,
  ensureToday,
  getWordOfDay,
  isAllQuestsDone,
  questValue,
  questsDone,
  type QuestTab,
} from "./dailyQuest";

interface DailyQuestCardProps {
  progress: LearnerProgress;
  onOpenWordOfDay: () => void;
  onClaimChest: () => void;
  /** Tiến độ Rương Tuần (chỉ khi có hồ sơ gia đình) */
  weekly?: { days: number; claimed: boolean } | null;
  onClaimWeekly?: () => void;
  onGoTo: (tab: QuestTab) => void;
  learnerGrade?: number;
}

export const DailyQuestCard: React.FC<DailyQuestCardProps> = ({
  progress,
  onOpenWordOfDay,
  onClaimChest,
  weekly,
  onClaimWeekly,
  onGoTo,
  learnerGrade,
}) => {
  const quest = ensureToday(progress.dailyQuest);
  const wordOfDay = getWordOfDay(undefined, learnerGrade);
  const allDone = isAllQuestsDone(quest);
  const doneCount = questsDone(quest);
  const freezeUsedToday = progress.lastFreezeUsedDate === getTodayIso();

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

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Chọn <strong>{CHEST_QUESTS_NEEDED} trong {QUESTS.length}</strong> thử thách em thích để mở Rương Kho Báu.
          </p>
          <span
            aria-label={`Đã xong ${doneCount} thử thách`}
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${allDone ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" : "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200"}`}
          >
            {allDone ? "✓ " : ""}
            {Math.min(doneCount, CHEST_QUESTS_NEEDED)}/{CHEST_QUESTS_NEEDED}
            {doneCount > CHEST_QUESTS_NEEDED ? ` · xong ${doneCount} thử thách 🌟` : ""}
          </span>
        </div>

        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {QUESTS.map((q) => {
            const value = questValue(quest, q.id);
            const done = value >= q.target;
            const pct = Math.min(100, Math.round((value / q.target) * 100));
            return (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => (q.tab === "wordOfDay" ? onOpenWordOfDay() : onGoTo(q.tab))}
                  title={`Đi tới: ${q.hint}`}
                  className={`flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border-2 px-2.5 py-2 text-left transition ${
                    done
                      ? "border-emerald-200 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/30"
                      : "border-slate-200 hover:border-sky-300 hover:bg-sky-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">{q.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-tight text-slate-800 dark:text-slate-100">{q.label}</span>
                    {q.target > 1 ? (
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <span className={`block h-full rounded-full ${done ? "bg-emerald-500" : "bg-sky-500"}`} style={{ width: `${pct}%` }} />
                      </span>
                    ) : null}
                  </span>
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" aria-label="Đã xong" />
                  ) : (
                    <span className="shrink-0 text-xs font-extrabold text-slate-500 dark:text-slate-400">
                      {Math.min(value, q.target)}/{q.target}
                    </span>
                  )}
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
              : `Hoàn thành ${CHEST_QUESTS_NEEDED}/${QUESTS.length} thử thách để mở Rương Kho Báu (còn ${CHEST_QUESTS_NEEDED - doneCount})`}
        </button>

        {weekly ? (
          <div className="mt-3 rounded-2xl border-2 border-violet-200 bg-violet-50/70 px-3 py-2.5 dark:border-violet-800/60 dark:bg-violet-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-violet-900 dark:text-violet-100">
                💎 Rương Tuần: mở rương {WEEKLY_DAYS_NEEDED} ngày trong tuần
              </span>
              <span className="flex gap-1" aria-label={`${Math.min(weekly.days, WEEKLY_DAYS_NEEDED)} trên ${WEEKLY_DAYS_NEEDED} ngày`}>
                {Array.from({ length: WEEKLY_DAYS_NEEDED }, (_, i) => (
                  <span
                    key={i}
                    className={`h-3.5 w-3.5 rounded-full border-2 ${i < weekly.days ? "border-violet-500 bg-violet-500" : "border-violet-300 bg-white dark:bg-slate-900"}`}
                  />
                ))}
              </span>
            </div>
            {weekly.claimed ? (
              <p className="mt-1 text-xs font-bold text-violet-700 dark:text-violet-300">Đã mở Rương Tuần này. Tuần sau gặp lại!</p>
            ) : weekly.days >= WEEKLY_DAYS_NEEDED ? (
              <button type="button" onClick={onClaimWeekly} className="clay-btn-gold animate-pulse mt-2 w-full py-2 text-sm">
                Mở Rương Tuần (+{WEEKLY_COINS} 🪙 · +{WEEKLY_XP} XP)
              </button>
            ) : (
              <p className="mt-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
                Tuần này em đã có {weekly.days}/{WEEKLY_DAYS_NEEDED} ngày. Tuần mới bắt đầu từ thứ Hai.
              </p>
            )}
          </div>
        ) : null}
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
        <button
          type="button"
          onClick={() => onGoTo("explore")}
          className="mt-2 rounded-2xl bg-white/70 px-3 py-2 text-left text-xs font-bold text-slate-700 hover:bg-white dark:bg-slate-800/60 dark:text-slate-200"
        >
          {(() => {
            const plan = todayPlan(getTodayIso(), learnerGrade);
            if (plan.kind === "theme") {
              return `${THEME_INFO[plan.card.theme].emoji} Khám phá hôm nay: ${plan.card.titleVi} (+${EXPLORE_XP} XP) →`;
            }
            if (plan.kind === "review") return "🧩 Chủ nhật: Ôn tập tuần cùng cả nhà →";
            return "💛 Thứ 7: Thử thách việc tốt →";
          })()}
        </button>
      </div>
    </section>
  );
};
