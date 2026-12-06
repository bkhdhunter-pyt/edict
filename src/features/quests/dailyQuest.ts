import type { DailyQuestState, WordEntry } from "@/types/app";
import { ALL_SEED_WORDS, SGK_UNITS } from "@/data/islands";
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
function uniqueWords(list: WordEntry[]): WordEntry[] {
  const seen = new Set<string>();
  return list.filter((w) => {
    const key = w.word.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const UNIQUE_WORDS: WordEntry[] = uniqueWords(ALL_SEED_WORDS);
const WORDS_BY_GRADE = new Map<number, WordEntry[]>();

/** Kho từ hợp với lớp của bé (lớp 3 học từ lớp 3...), không có lớp thì dùng cả kho */
function poolForGrade(grade?: number): WordEntry[] {
  if (!grade) return UNIQUE_WORDS;
  let pool = WORDS_BY_GRADE.get(grade);
  if (!pool) {
    pool = uniqueWords(SGK_UNITS.filter((u) => u.grade === grade).flatMap((u) => u.words));
    WORDS_BY_GRADE.set(grade, pool);
  }
  return pool.length > 0 ? pool : UNIQUE_WORDS;
}

/** Mỗi ngày một từ cố định (cả ngày giống nhau, ngày sau đổi từ khác) */
export function getWordOfDay(dateIso: string = getTodayIso(), grade?: number): WordEntry {
  const pool = poolForGrade(grade);
  let hash = 0;
  for (const ch of dateIso) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length];
}
