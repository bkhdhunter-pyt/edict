"use client";

import type {
  DailyQuestState,
  LearnerProgress,
  SavedWordItem,
  WordEntry,
} from "@/types/app";
import {
  calculateLevelInfo,
  evaluateUnlockedBadges,
} from "@/features/progression/xpEngine";
import { applyInactivityDecay } from "@/features/progression/xpRules";

const PROGRESS_KEY = "edict_learner_progress_v1";
const SAVED_WORDS_KEY = "edict_saved_words_v1";
const CUSTOM_API_KEY = "edict_custom_gemini_key_v1";
const THEME_KEY = "edict_theme_mode_v1";
const WELCOME_DATE_KEY = "edict_welcome_shown_date_v1";

const IDB_NAME = "edict_starlight_db";
const IDB_VERSION = 1;
const WORD_CACHE_STORE = "word_cache";

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00`);
  const b = new Date(`${toIso}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (24 * 60 * 60 * 1000));
}

/** Ngày thứ Hai của tuần hiện tại (YYYY-MM-DD) */
export function getWeekKey(date: Date = new Date()): string {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7; // thứ Hai = 0
  d.setDate(d.getDate() - day);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export function freshDailyQuest(date: string = getTodayIso()): DailyQuestState {
  return {
    date,
    lookups: 0,
    flashcards: 0,
    games: 0,
    chestClaimed: false,
    wordOfDayDone: false,
  };
}

export function getDefaultProgress(): LearnerProgress {
  return {
    explorerName: "Nhà Thám Hiểm Nhí",
    xp: 0,
    level: 1,
    streakDays: 1,
    lastActiveDate: getTodayIso(),
    wordsLookedUp: 0,
    flashcardsReviewed: 0,
    gamesWon: 0,
    sentencesChecked: 0,
    soundEnabled: true,
    islandStars: {},
    unlockedBadges: [],
    dailyQuest: freshDailyQuest(),
    streakFreezes: 1,
    bossDefeated: [],
    outfit: "captain",
    weeklyXp: 0,
    weekKey: getWeekKey(),
    xpHistory: {},
    lastStudyDate: getTodayIso(),
    decayCheckedDate: getTodayIso(),
  };
}

export function loadProgress(): LearnerProgress {
  if (typeof window === "undefined") return getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      const initial = getDefaultProgress();
      saveProgress(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
    const today = getTodayIso();
    const yesterday = getYesterdayIso();

    let streakDays = parsed.streakDays ?? 1;
    const lastDate = parsed.lastActiveDate ?? today;
    let streakFreezes = parsed.streakFreezes ?? 1;
    let lastFreezeUsedDate = parsed.lastFreezeUsedDate;

    if (lastDate !== today) {
      if (lastDate === yesterday) {
        streakDays += 1;
      } else {
        // Lỡ quên học vài ngày: dùng Băng Giữ Lửa để giữ chuỗi nếu đủ
        const missedDays = daysBetween(lastDate, today) - 1;
        if (missedDays > 0 && streakFreezes >= missedDays) {
          streakFreezes -= missedDays;
          streakDays += 1;
          lastFreezeUsedDate = today;
        } else {
          streakDays = 1;
        }
      }
    }

    const dailyQuest =
      parsed.dailyQuest && parsed.dailyQuest.date === today
        ? parsed.dailyQuest
        : freshDailyQuest(today);

    // Lâu không học thì bị trừ dần điểm (sau 2 ngày được nghỉ)
    const lastStudyDate = parsed.lastStudyDate ?? parsed.lastActiveDate ?? today;
    const decay = applyInactivityDecay(
      Math.max(0, parsed.xp ?? 0),
      lastStudyDate,
      parsed.decayCheckedDate,
      today
    );
    const xp = decay.xp;
    const levelInfo = calculateLevelInfo(xp);

    const merged: LearnerProgress = {
      explorerName: parsed.explorerName || "Nhà Thám Hiểm Nhí",
      xp,
      level: levelInfo.level,
      streakDays,
      lastActiveDate: today,
      wordsLookedUp: parsed.wordsLookedUp ?? 0,
      flashcardsReviewed: parsed.flashcardsReviewed ?? 0,
      gamesWon: parsed.gamesWon ?? 0,
      sentencesChecked: parsed.sentencesChecked ?? 0,
      soundEnabled: parsed.soundEnabled ?? true,
      islandStars: parsed.islandStars ?? {},
      unlockedBadges: parsed.unlockedBadges ?? [],
      dailyQuest,
      streakFreezes,
      lastFreezeUsedDate,
      bossDefeated: parsed.bossDefeated ?? [],
      outfit: parsed.outfit ?? "captain",
      weeklyXp: parsed.weekKey === getWeekKey() ? parsed.weeklyXp ?? 0 : 0,
      weekKey: getWeekKey(),
      xpHistory: parsed.xpHistory ?? {},
      lessonScores: parsed.lessonScores ?? {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      studyLog: parsed.studyLog ?? {},
      studyMinutes: parsed.studyMinutes ?? {},
      chestDays: parsed.chestDays ?? 0,
      exploreDone: Array.isArray(parsed.exploreDone) ? parsed.exploreDone : [],
      gratitude: Array.isArray(parsed.gratitude) ? parsed.gratitude : [],
      storiesBest: Array.isArray(parsed.storiesBest) ? parsed.storiesBest : [],
      wordOfDayCount: typeof parsed.wordOfDayCount === "number" ? parsed.wordOfDayCount : 0,
      lastStudyDate,
      decayCheckedDate: today,
      lastDecay:
        decay.lost > 0 ? { date: today, amount: decay.lost, days: decay.days } : parsed.lastDecay,
    };
    merged.unlockedBadges = evaluateUnlockedBadges(merged);
    saveProgress(merged);
    return merged;
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: LearnerProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

export function loadSavedWords(): SavedWordItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_WORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedWordItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedWords(items: SavedWordItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(items));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

/**
 * Tính khoảng cách nhắc ôn Spaced Repetition (SRS) theo bậc nhớ 0..5
 */
const SRS_INTERVALS_MS = [
  0,
  6 * 60 * 60 * 1000, // Bậc 1: 6 giờ
  24 * 60 * 60 * 1000, // Bậc 2: 1 ngày
  3 * 24 * 60 * 60 * 1000, // Bậc 3: 3 ngày
  7 * 24 * 60 * 60 * 1000, // Bậc 4: 7 ngày
  14 * 24 * 60 * 60 * 1000, // Bậc 5: 14 ngày
];

export function updateSrsRating(
  item: SavedWordItem,
  rating: "forgot" | "good" | "easy"
): SavedWordItem {
  let nextStage = item.srsStage;
  if (rating === "forgot") {
    nextStage = 1;
  } else if (rating === "good") {
    nextStage = Math.min(5, item.srsStage + 1);
  } else {
    nextStage = Math.min(5, item.srsStage + 2);
  }

  const delay = SRS_INTERVALS_MS[nextStage] ?? SRS_INTERVALS_MS[1];
  return {
    ...item,
    srsStage: nextStage,
    isHard: rating === "forgot" ? true : rating === "easy" ? false : item.isHard,
    reviewCount: item.reviewCount + 1,
    nextReviewAt: Date.now() + delay,
  };
}

/* ---------------- IndexedDB Cache cho từ đã tra AI ---------------- */

function openWordCacheDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(WORD_CACHE_STORE)) {
        db.createObjectStore(WORD_CACHE_STORE, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Bé tiểu học có bản giải nghĩa riêng (dễ hơn) nên lưu ở khoá riêng "p:" */
function cacheKey(word: string, primary?: boolean): string {
  const key = word.trim().toLowerCase();
  return key && primary ? `p:${key}` : key;
}

export async function getCachedWord(query: string, primary?: boolean): Promise<WordEntry | null> {
  const key = cacheKey(query, primary);
  if (!key) return null;
  try {
    const db = await openWordCacheDb();
    return await new Promise<WordEntry | null>((resolve) => {
      const tx = db.transaction(WORD_CACHE_STORE, "readonly");
      const store = tx.objectStore(WORD_CACHE_STORE);
      const getReq = store.get(key);
      getReq.onsuccess = () => {
        const record = getReq.result as { key: string; entry: WordEntry } | undefined;
        resolve(record?.entry ?? null);
      };
      getReq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function setCachedWord(
  entry: WordEntry,
  primary?: boolean,
  /** Lưu theo đúng chữ đã gõ (mặc định: theo từ AI trả về) */
  lookupKey?: string
): Promise<void> {
  const key = cacheKey(lookupKey ?? entry.word, primary);
  if (!key) return;
  try {
    const db = await openWordCacheDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(WORD_CACHE_STORE, "readwrite");
      const store = tx.objectStore(WORD_CACHE_STORE);
      store.put({ key, entry, updatedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Bỏ qua an toàn nếu trình duyệt ở chế độ ẩn danh nghiêm ngặt
  }
}

/* ---------------- API Key cá nhân dự phòng & Giao diện ---------------- */

export function sanitizeGeminiKey(raw: string): string {
  // Loại bỏ khoảng trắng ẩn, ký tự Unicode vô hình (như zero-width space) hoặc dấu ngoặc kép thừa khi sao chép
  return raw.replace(/["'\s\u200B-\u200D\uFEFF]/g, "").replace(/[^\x21-\x7E]/g, "");
}

export function loadCustomGeminiKey(): string {
  if (typeof window === "undefined") return "";
  const stored = window.localStorage.getItem(CUSTOM_API_KEY) ?? "";
  const cleaned = sanitizeGeminiKey(stored);
  if (cleaned !== stored) {
    if (cleaned) {
      window.localStorage.setItem(CUSTOM_API_KEY, cleaned);
    } else {
      window.localStorage.removeItem(CUSTOM_API_KEY);
    }
  }
  return cleaned;
}

export function saveCustomGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  const cleaned = sanitizeGeminiKey(key);
  if (cleaned) {
    window.localStorage.setItem(CUSTOM_API_KEY, cleaned);
  } else {
    window.localStorage.removeItem(CUSTOM_API_KEY);
  }
}

export function loadThemeMode(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "dark" ? "dark" : "light";
}

export function saveThemeMode(mode: "light" | "dark"): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_KEY, mode);
}

/* ---------------- Sao Lưu & Khôi Phục Mã Kho Báu ---------------- */

interface BackupPayload {
  version: 1;
  exportedAt: string;
  progress: LearnerProgress;
  savedWords: SavedWordItem[];
}

export function exportTreasureBackupCode(
  progress: LearnerProgress,
  savedWords: SavedWordItem[]
): string {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    progress,
    savedWords,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return `EDICT1-${window.btoa(binary)}`;
}

export function importTreasureBackupCode(code: string): {
  progress: LearnerProgress;
  savedWords: SavedWordItem[];
} {
  const cleaned = code.trim().replace(/^EDICT1-/, "");
  const binary = window.atob(cleaned);
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json) as Partial<BackupPayload>;

  if (!parsed.progress || typeof parsed.progress.xp !== "number") {
    throw new Error("Mã sao lưu không hợp lệ.");
  }

  const levelInfo = calculateLevelInfo(parsed.progress.xp);
  const restoredProgress: LearnerProgress = {
    ...getDefaultProgress(),
    ...parsed.progress,
    level: levelInfo.level,
  };
  restoredProgress.unlockedBadges = evaluateUnlockedBadges(restoredProgress);
  const restoredWords = Array.isArray(parsed.savedWords) ? parsed.savedWords : [];

  saveProgress(restoredProgress);
  saveSavedWords(restoredWords);

  return {
    progress: restoredProgress,
    savedWords: restoredWords,
  };
}

/* ---------------- Bảng chào mừng: chỉ hiện 1 lần mỗi ngày ---------------- */

export function shouldShowWelcomeToday(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const today = getTodayIso();
    if (window.localStorage.getItem(WELCOME_DATE_KEY) === today) return false;
    window.localStorage.setItem(WELCOME_DATE_KEY, today);
    return true;
  } catch {
    return true;
  }
}

/** Xoá tiến độ trên máy (khi bé đăng xuất để người khác đăng nhập) */
export function clearLocalLearnerData(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PROGRESS_KEY);
  window.localStorage.removeItem(SAVED_WORDS_KEY);
}

/** Ghi dữ liệu tải từ máy chủ vào máy rồi đọc lại (tự tính chuỗi ngày, nhiệm vụ, tuần) */
export function adoptRemoteLearnerData(
  progress: Partial<LearnerProgress>,
  savedWords: SavedWordItem[]
): { progress: LearnerProgress; savedWords: SavedWordItem[] } {
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  saveSavedWords(Array.isArray(savedWords) ? savedWords : []);
  return { progress: loadProgress(), savedWords: loadSavedWords() };
}

/** Có tiến độ học trên máy này chưa (để hỏi có chuyển vào hồ sơ mới không) */
export function hasLocalProgress(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return false;
    const p = JSON.parse(raw) as Partial<LearnerProgress>;
    return (p.xp ?? 0) > 0;
  } catch {
    return false;
  }
}
