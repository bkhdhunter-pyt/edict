import type { DailyQuestState, WordEntry } from "@/types/app";
import { ALL_SEED_WORDS } from "@/data/islands";
import { freshDailyQuest, getTodayIso } from "@/lib/storage";

export const QUEST_TARGETS = {
  lookups: 3,
  flashcards: 5,
  games: 1,
} as const;

export const CHEST_XP = 50;
export const WORD_OF_DAY_XP = 15;
export const MAX_STREAK_FREEZES = 2;

export type QuestStatKey =
  | "wordsLookedUp"
  | "flashcardsReviewed"
  | "gamesWon"
  | "sentencesChecked";

/** Lấy nhiệm vụ của hôm nay (tự làm mới khi sang ngày) */
export function ensureToday(state: DailyQuestState | undefined): DailyQuestState {
  const today = getTodayIso();
  return state && state.date === today ? state : freshDailyQuest(today);
}

export function bumpDailyQuest(
  state: DailyQuestState | undefined,
  statKey?: QuestStatKey
): DailyQuestState {
  const current = ensureToday(state);
  if (statKey === "wordsLookedUp") return { ...current, lookups: current.lookups + 1 };
  if (statKey === "flashcardsReviewed")
    return { ...current, flashcards: current.flashcards + 1 };
  if (statKey === "gamesWon") return { ...current, games: current.games + 1 };
  return current;
}

export function isAllQuestsDone(state: DailyQuestState): boolean {
  return (
    state.lookups >= QUEST_TARGETS.lookups &&
    state.flashcards >= QUEST_TARGETS.flashcards &&
    state.games >= QUEST_TARGETS.games
  );
}

/** Danh sách từ không trùng để chọn "Từ của ngày" */
const UNIQUE_WORDS: WordEntry[] = (() => {
  const seen = new Set<string>();
  return ALL_SEED_WORDS.filter((w) => {
    const key = w.word.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();

/** Mỗi ngày một từ cố định (cả ngày giống nhau, ngày sau đổi từ khác) */
export function getWordOfDay(dateIso: string = getTodayIso()): WordEntry {
  let hash = 0;
  for (const ch of dateIso) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return UNIQUE_WORDS[hash % UNIQUE_WORDS.length];
}
