/**
 * Bạn Đồng Hành: trứng, nở, năng lượng, tiến hoá và 10 thử thách nhận trứng mới.
 * Dùng chung cho máy chủ và trình duyệt.
 */
import { HATCH_WEIGHTS, PET_LINES, type PetElement, type PetLine, type PetRarity } from "@/data/companions";
import type { LearnerProgress } from "@/types/app";
import type { RobotCare } from "@/lib/robotCare";

export interface PetEgg {
  id: string;
  source: "first" | "challenge";
  /** Số ngày học (ngày mở rương) lúc nhận trứng */
  startDays: number;
  needDays: number;
  createdAt: number;
}

export interface Companion {
  id: string;
  line: string;
  stage: 0 | 1 | 2;
  energy: number;
  nickname?: string;
  hatchedDate: string;
  /** Dạng bé muốn hiển thị (bé thích dạng nhỏ thì vẫn giữ được sau khi tiến hoá) */
  shownStage?: 0 | 1 | 2;
}

export type ChallengeType =
  | "lookups"
  | "flashcards"
  | "games"
  | "lessonParts"
  | "explore"
  | "gratitude"
  | "studyDays"
  | "xp"
  | "stars"
  | "bosses"
  | "wordOfDay";

export interface ChallengeTask {
  type: ChallengeType;
  target: number;
  base: number;
}

export interface PetChallenge {
  id: string;
  startedAt: number;
  tasks: ChallengeTask[];
}

export interface PetState {
  eggs: PetEgg[];
  companions: Companion[];
  activeId?: string;
  crystals: Partial<Record<PetElement, number>>;
  /** Đồ đã mua ở Cửa hàng (mũ, đồ đi kèm, phông nền) */
  owned?: string[];
  /** Đồ đang đeo của từng bạn */
  gear?: Record<string, { hat?: string; held?: string }>;
  /** Phông nền nhà bạn đồng hành */
  background?: string;
  /** Bánh đã cho ăn hôm nay / pha lê đã mua tuần này (giới hạn) */
  treats?: { date: string; count: number };
  crystalBuys?: { week: string; count: number };
  /** Pha lê Cầu Vồng chưa chọn bạn nhận (từ Rương Tuần) — bé tặng cho bạn nào thì thành pha lê hệ của bạn đó */
  giftCrystals?: number;
  challenge?: PetChallenge;
  /** Bảo dưỡng rô-bốt hệ Kim theo mã bạn đồng hành */
  robotCare?: Record<string, RobotCare>;
}

export const FIRST_EGG_DAYS = 10;
export const NEXT_EGG_DAYS = 3;
/** Năng lượng cần để tiến hoá: bé con → thiếu niên, thiếu niên → trưởng thành */
export const EVOLVE_ENERGY = [30, 36] as const;
export const EVOLVE_CRYSTALS = [1, 2] as const;
export const CRYSTAL_DUST_COST = 15;
export const MAX_COMPANIONS = 40;

export function emptyPetState(): PetState {
  return { eggs: [], companions: [], crystals: {} };
}

/** Dạng đang hiển thị: không vượt quá dạng đã đạt */
export function shownStage(c: Pick<Companion, "stage" | "shownStage">): 0 | 1 | 2 {
  const s = c.shownStage ?? c.stage;
  return (s > c.stage ? c.stage : s < 0 ? 0 : s) as 0 | 1 | 2;
}

/** Bạn này đã đủ năng lượng + pha lê để tiến hoá chưa */
export function canEvolve(c: Companion, crystals: Partial<Record<PetElement, number>>, element: PetElement): boolean {
  const need = evolveNeed(c.stage);
  return Boolean(need && c.energy >= need.energy && (crystals[element] ?? 0) >= need.crystals);
}

export function evolveNeed(stage: number): { energy: number; crystals: number } | null {
  if (stage >= 2) return null;
  return { energy: EVOLVE_ENERGY[stage], crystals: EVOLVE_CRYSTALS[stage] };
}

/** Năng lượng tối đa con này cần giữ (đầy thì thôi cộng) */
export function energyCap(stage: number): number {
  return evolveNeed(stage)?.energy ?? 0;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function unit(seed: string): number {
  let t = hash(seed) + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Chọn dòng khi trứng nở: theo độ hiếm, ưu tiên dòng bé chưa có */
export function pickHatchLine(seed: string, ownedLines: string[]): PetLine {
  const owned = new Set(ownedLines);
  const fresh = PET_LINES.filter((l) => !owned.has(l.id));
  const pool = fresh.length > 0 ? fresh : PET_LINES;
  const rarities = (Object.keys(HATCH_WEIGHTS) as PetRarity[]).filter((r) => pool.some((l) => l.rarity === r));
  const total = rarities.reduce((s, r) => s + HATCH_WEIGHTS[r], 0);
  let roll = unit(`${seed}:rarity`) * total;
  let rarity = rarities[rarities.length - 1];
  for (const r of rarities) {
    if (roll < HATCH_WEIGHTS[r]) {
      rarity = r;
      break;
    }
    roll -= HATCH_WEIGHTS[r];
  }
  const list = pool.filter((l) => l.rarity === rarity);
  return list[Math.floor(unit(`${seed}:line`) * list.length) % list.length];
}

/* ---------- Thử thách nhận trứng mới ---------- */

export const CHALLENGE_INFO: Record<ChallengeType, { label: (n: number) => string; emoji: string; primary: number; secondary: number }> = {
  lookups: { emoji: "🔭", label: (n) => `Tra ${n} từ mới`, primary: 8, secondary: 15 },
  flashcards: { emoji: "🃏", label: (n) => `Ôn ${n} thẻ Flashcard`, primary: 15, secondary: 30 },
  games: { emoji: "🎮", label: (n) => `Thắng ${n} Mini-Game`, primary: 3, secondary: 5 },
  lessonParts: { emoji: "📘", label: (n) => `Đạt từ 80% ở ${n} phần bài học`, primary: 2, secondary: 4 },
  explore: { emoji: "🧭", label: (n) => `Hoàn thành ${n} thẻ Khám phá`, primary: 3, secondary: 4 },
  gratitude: { emoji: "🙏", label: (n) => `Viết ${n} trang Nhật ký biết ơn`, primary: 2, secondary: 3 },
  studyDays: { emoji: "🎁", label: (n) => `Mở Rương Kho Báu ${n} ngày`, primary: 5, secondary: 6 },
  xp: { emoji: "⭐", label: (n) => `Kiếm thêm ${n} XP`, primary: 300, secondary: 600 },
  stars: { emoji: "🏝️", label: (n) => `Thu thêm ${n} sao ở Đảo Từ Vựng`, primary: 3, secondary: 6 },
  bosses: { emoji: "🐉", label: (n) => `Hạ ${n} Boss đảo`, primary: 1, secondary: 2 },
  wordOfDay: { emoji: "📅", label: (n) => `Học Từ Của Ngày ${n} lần`, primary: 3, secondary: 4 },
};

export const CHALLENGE_COUNT = 10;
export type ChallengeMetrics = Record<ChallengeType, number>;

/** Số liệu hiện tại của bé (studyDays do máy chủ tự tính) */
export function clientMetrics(p: LearnerProgress): Omit<ChallengeMetrics, "studyDays"> {
  return {
    lookups: p.wordsLookedUp ?? 0,
    flashcards: p.flashcardsReviewed ?? 0,
    games: p.gamesWon ?? 0,
    lessonParts: Object.values(p.lessonScores ?? {}).filter((v) => v >= 80).length,
    explore: (p.exploreDone ?? []).length,
    gratitude: (p.gratitude ?? []).length,
    xp: p.xp ?? 0,
    stars: Object.values(p.islandStars ?? {}).reduce((s, v) => s + (Number(v) || 0), 0),
    bosses: (p.bossDefeated ?? []).length,
    wordOfDay: p.wordOfDayCount ?? 0,
  };
}

/** Tạo 10 thử thách theo độ tuổi (lớp 3–5 nhẹ hơn lớp 6–9) */
export function buildChallenge(seed: string, grade: number, metrics: ChallengeMetrics): ChallengeTask[] {
  const types = Object.keys(CHALLENGE_INFO) as ChallengeType[];
  const order = [...types].sort((a, b) => unit(`${seed}:${a}`) - unit(`${seed}:${b}`));
  const primary = grade <= 5;
  // Lớp 3–5 bỏ thử thách Boss (khó) nếu còn lựa chọn khác
  const chosen = (primary ? order.filter((t) => t !== "bosses") : order).slice(0, CHALLENGE_COUNT);
  return chosen.map((type) => ({
    type,
    target: primary ? CHALLENGE_INFO[type].primary : CHALLENGE_INFO[type].secondary,
    base: Math.max(0, Math.floor(Number(metrics[type]) || 0)),
  }));
}

export function taskProgress(task: ChallengeTask, metrics: Partial<ChallengeMetrics>): number {
  return Math.max(0, Math.min(task.target, Math.floor((Number(metrics[task.type]) || 0) - task.base)));
}

/* ---------- Tâm trạng ---------- */

export const MOOD_EVENT = "edict:pet-mood";
export const PETS_CHANGED_EVENT = "edict:pets-changed";
export const PRAISE_EVENT = "edict:pet-praise";

export interface PraiseDetail {
  en: string;
  vi: string;
}

/** Lời khen cụ thể theo việc bé vừa làm (bạn đồng hành nói ra) */
export function emitPraise(detail: PraiseDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PRAISE_EVENT, { detail }));
}

export type MoodSignal = "correct" | "wrong" | "xp" | "combo" | "reward" | "levelup" | "break";

export function emitMood(signal: MoodSignal): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(MOOD_EVENT, { detail: signal }));
}

/** Bé vào / rời sân thi đấu: bạn đồng hành nổi ở góc màn hình chuyển sang thế chiến đấu */
export const BATTLE_EVENT = "edict:pet-battle";

export function emitBattle(on: boolean): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(BATTLE_EVENT, { detail: on }));
}

export function emitPetsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PETS_CHANGED_EVENT));
}
