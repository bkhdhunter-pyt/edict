import type { LearnerProgress } from "@/types/app";

/**
 * Luật tính XP chặt chẽ:
 *  - Mỗi hoạt động (một thẻ từ, một bài trò chơi, một Boss...) có "mã hoạt động".
 *  - Lần đầu được đủ điểm; các lần sau giảm dần: 100% → 2/3 → 40% → 20% → từ lần thứ 5 chỉ còn 1 XP.
 *    Ví dụ thẻ Flashcard 15 XP: 15 → 10 → 6 → 3 → 1 → 1...
 *  - Mỗi hoạt động chỉ được tính điểm 1 lần trong ngày (làm lại trong ngày = 0 XP).
 *  - Lâu không học: từ ngày thứ 3 vắng mặt, mỗi ngày bị trừ 2% tổng XP (tối thiểu 5 XP/ngày).
 */

const REPEAT_FACTORS = [1, 2 / 3, 0.4, 0.2];

/** Số ngày được nghỉ mà không bị trừ điểm */
export const DECAY_GRACE_DAYS = 2;
/** Mỗi ngày vắng (sau thời gian được nghỉ) bị trừ bao nhiêu phần tổng XP */
export const DECAY_RATE = 0.02;
const DECAY_MIN_PER_DAY = 5;
/** Tính tối đa bao nhiêu ngày vắng (tránh trừ sạch điểm sau kỳ nghỉ dài) */
const DECAY_MAX_DAYS = 30;

/** Giới hạn số lần nhận điểm mỗi ngày cho từng loại hoạt động dễ "cày" */
const DAILY_CAPS: Record<string, number> = {
  lk: 20, // tra từ mới
  pr: 15, // phát âm
  sc: 10, // đặt câu
  gr: 5, // hỏi ngữ pháp
};

export interface XpReward {
  amount: number;
  /** Đây là lần thứ mấy được tính điểm (1 = lần đầu) */
  nth: number;
  /** Hôm nay hoạt động này đã được tính điểm rồi */
  alreadyToday: boolean;
  /** Hôm nay loại hoạt động này đã đủ lượt nhận điểm */
  dailyCapReached?: boolean;
}

export function rewardForRepeat(base: number, timesBefore: number): number {
  if (timesBefore >= REPEAT_FACTORS.length) return 1;
  return Math.max(1, Math.round(base * REPEAT_FACTORS[timesBefore]));
}

export function computeReward(
  progress: Pick<LearnerProgress, "xpHistory">,
  activityKey: string | undefined,
  base: number,
  today: string
): XpReward {
  if (!activityKey) return { amount: base, nth: 1, alreadyToday: false };
  const rec = progress.xpHistory?.[activityKey];
  const timesBefore = rec?.[0] ?? 0;
  if (rec && rec[1] === today) {
    return { amount: 0, nth: timesBefore, alreadyToday: true };
  }
  const kind = activityKey.split(":")[0];
  const cap = DAILY_CAPS[kind];
  if (cap !== undefined) {
    let usedToday = 0;
    for (const [key, value] of Object.entries(progress.xpHistory ?? {})) {
      if (value[1] === today && key.startsWith(`${kind}:`)) usedToday += 1;
    }
    if (usedToday >= cap) {
      return { amount: 0, nth: timesBefore, alreadyToday: false, dailyCapReached: true };
    }
  }
  return {
    amount: rewardForRepeat(base, timesBefore),
    nth: timesBefore + 1,
    alreadyToday: false,
  };
}

/** Ghi nhận hoạt động vừa được tính điểm hôm nay */
export function recordActivity(
  history: LearnerProgress["xpHistory"],
  activityKey: string | undefined,
  today: string
): LearnerProgress["xpHistory"] {
  if (!activityKey) return history;
  const rec = history?.[activityKey];
  if (rec && rec[1] === today) return history;
  return { ...(history ?? {}), [activityKey]: [(rec?.[0] ?? 0) + 1, today] };
}

/** Cộng XP vào nhật ký theo ngày, chỉ giữ 30 ngày gần nhất */
export function logStudyXp(
  log: Record<string, number> | undefined,
  today: string,
  amount: number
): Record<string, number> {
  const next = { ...(log ?? {}), [today]: (log?.[today] ?? 0) + amount };
  const days = Object.keys(next).sort();
  for (const d of days.slice(0, Math.max(0, days.length - 30))) delete next[d];
  return next;
}

/** Chuẩn hoá chữ trong mã hoạt động */
export function activityKey(kind: string, id: string): string {
  return `${kind}:${id.trim().toLowerCase().slice(0, 60)}`;
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00`);
  const b = new Date(`${toIso}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

/** Số ngày vắng đáng bị trừ điểm tính tới một ngày nào đó */
function penalizedDays(lastStudy: string, until: string): number {
  const missed = daysBetween(lastStudy, until) - 1; // không tính ngày hôm nay
  return Math.max(0, Math.min(DECAY_MAX_DAYS, missed - DECAY_GRACE_DAYS));
}

export interface DecayResult {
  xp: number;
  lost: number;
  days: number;
}

/**
 * Trừ điểm khi lâu không học. Chỉ trừ phần ngày chưa bị trừ (gọi nhiều lần trong ngày vẫn an toàn).
 */
export function applyInactivityDecay(
  xp: number,
  lastStudyDate: string | undefined,
  decayCheckedDate: string | undefined,
  today: string
): DecayResult {
  if (!lastStudyDate || xp <= 0) return { xp, lost: 0, days: 0 };
  const total = penalizedDays(lastStudyDate, today);
  const already =
    decayCheckedDate && decayCheckedDate > lastStudyDate
      ? penalizedDays(lastStudyDate, decayCheckedDate)
      : 0;
  const days = Math.max(0, total - already);
  let current = xp;
  for (let i = 0; i < days; i++) {
    current -= Math.min(current, Math.max(DECAY_MIN_PER_DAY, Math.round(current * DECAY_RATE)));
  }
  return { xp: current, lost: xp - current, days };
}
