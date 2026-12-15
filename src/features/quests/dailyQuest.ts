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

/* ---------- 10 thử thách mỗi ngày: xong 3 cái bất kỳ là mở được Rương Kho Báu ---------- */

export type QuestId =
  | "lookups"
  | "flashcards"
  | "games"
  | "wordOfDay"
  | "explore"
  | "lesson"
  | "gratitude"
  | "tutor"
  | "arena"
  | "study";

/** Thử thách không có bộ đếm riêng thì đếm trong `extra` */
export type ExtraQuestId = Exclude<QuestId, "lookups" | "flashcards" | "games" | "wordOfDay">;

export type QuestTab =
  | "dictionary"
  | "flashcards"
  | "games"
  | "explore"
  | "lessons"
  | "tutor"
  | "family"
  | "study";

export interface QuestDef {
  id: QuestId;
  emoji: string;
  label: string;
  target: number;
  /** Bấm vào thì đi tới mục nào (Từ Của Ngày mở thẳng thẻ từ) */
  tab: QuestTab | "wordOfDay";
  hint: string;
}

export const QUESTS: QuestDef[] = [
  { id: "lookups", emoji: "🔭", label: "Tra 3 từ mới", target: QUEST_TARGETS.lookups, tab: "dictionary", hint: "Tra Từ AI" },
  { id: "flashcards", emoji: "🃏", label: "Ôn 5 thẻ Flashcard", target: QUEST_TARGETS.flashcards, tab: "flashcards", hint: "3D Flashcard" },
  { id: "games", emoji: "🎮", label: "Thắng 1 Mini-Game", target: QUEST_TARGETS.games, tab: "games", hint: "Mini-Game" },
  { id: "wordOfDay", emoji: "⭐", label: "Học Từ Của Ngày", target: 1, tab: "wordOfDay", hint: "Bấm để học ngay" },
  { id: "study", emoji: "📚", label: "Học Bài: xong 1 lượt câu hỏi", target: 1, tab: "study", hint: "Học Bài" },
  { id: "lesson", emoji: "📘", label: "Đạt từ 80% ở 1 phần bài học", target: 1, tab: "lessons", hint: "Bài Học" },
  { id: "explore", emoji: "🧭", label: "Làm thẻ Khám phá hôm nay", target: 1, tab: "explore", hint: "Khám Phá" },
  { id: "gratitude", emoji: "🙏", label: "Viết Nhật ký biết ơn", target: 1, tab: "explore", hint: "Khám Phá" },
  { id: "tutor", emoji: "🤖", label: "Hỏi Gia Sư AI 1 câu ngữ pháp", target: 1, tab: "tutor", hint: "Gia Sư AI" },
  { id: "arena", emoji: "🏆", label: "Hoàn thành 1 lượt Thi Đấu", target: 1, tab: "family", hint: "Thi Đấu" },
];

export const CHEST_QUESTS_NEEDED = 3;

export function questValue(state: DailyQuestState, id: QuestId): number {
  if (id === "lookups") return state.lookups;
  if (id === "flashcards") return state.flashcards;
  if (id === "games") return state.games;
  if (id === "wordOfDay") return state.wordOfDayDone ? 1 : 0;
  return state.extra?.[id] ?? 0;
}

export function questsDone(state: DailyQuestState): number {
  return QUESTS.filter((q) => questValue(state, q.id) >= q.target).length;
}

/** Đủ 3/10 thử thách thì mở được rương */
export function isAllQuestsDone(state: DailyQuestState): boolean {
  return questsDone(state) >= CHEST_QUESTS_NEEDED;
}

export function bumpExtraQuest(state: DailyQuestState | undefined, id: ExtraQuestId): DailyQuestState {
  const current = ensureToday(state);
  return { ...current, extra: { ...(current.extra ?? {}), [id]: (current.extra?.[id] ?? 0) + 1 } };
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
