/**
 * Tóm tắt tiến độ học của một bé cho trang Phụ huynh (chạy trên máy chủ).
 * Chỉ đọc dữ liệu tiến độ đã đồng bộ, không trả về dữ liệu thô.
 */

export const REPORT_PARTS = ["vocab", "grammar", "sound", "listening", "reading", "speaking", "test"] as const;
export type ReportPart = (typeof REPORT_PARTS)[number];
const CORE_PARTS: ReportPart[] = ["vocab", "grammar", "sound", "listening", "reading", "test"];
const PASS = 60;

export interface PartStat {
  /** Số Unit đã đạt (≥ 60%) */
  passed: number;
  /** Số Unit đã làm */
  tried: number;
  /** Điểm trung bình (%) các lần cao nhất */
  avg: number;
}

export interface ChildReport {
  studyDays: Array<[string, number]>;
  activeDays7: number;
  xp7: number;
  /** Số phút học thật trong 7 ngày (đồng hồ nghỉ giải lao) */
  minutes7: number;
  minutesToday: number;
  unitsDone: number;
  unitsStarted: number;
  parts: Record<ReportPart, PartStat>;
  /** Phần học cần chú ý (điểm trung bình thấp nhất trong các phần đã làm) */
  weakest: ReportPart | null;
  /** Unit đang dở: đã bắt đầu nhưng chưa đạt hết 6 phần chính */
  inProgress: Array<{ unitId: string; done: number }>;
  mistakes: { total: number; byTag: Record<string, number>; examples: Array<{ prompt: string; answer: string; tag: string; wrong: number }> };
}

function lastDays(today: string, n: number): string[] {
  const base = new Date(`${today}T00:00:00Z`).getTime();
  return Array.from({ length: n }, (_, i) => new Date(base - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

export function buildChildReport(progress: unknown, today: string): ChildReport {
  const p = (progress ?? {}) as Record<string, unknown>;
  const scores = (p.lessonScores && typeof p.lessonScores === "object" ? p.lessonScores : {}) as Record<string, number>;
  const log = (p.studyLog && typeof p.studyLog === "object" ? p.studyLog : {}) as Record<string, number>;
  const mistakes = Array.isArray(p.mistakes) ? (p.mistakes as Array<Record<string, unknown>>) : [];

  const days = lastDays(today, 14);
  const minutes = (p.studyMinutes ?? {}) as Record<string, number>;
  const studyDays = days.map((d): [string, number] => [d, Number(log[d] ?? 0) || 0]);
  const last7 = studyDays.slice(-7);

  const parts = Object.fromEntries(REPORT_PARTS.map((k) => [k, { passed: 0, tried: 0, avg: 0 }])) as Record<ReportPart, PartStat>;
  const sums: Record<string, number> = {};
  const units = new Map<string, number>();
  for (const [key, raw] of Object.entries(scores)) {
    const [unitId, part] = key.split(":");
    if (!unitId || !(REPORT_PARTS as readonly string[]).includes(part)) continue;
    const pct = Number(raw) || 0;
    const stat = parts[part as ReportPart];
    stat.tried += 1;
    sums[part] = (sums[part] ?? 0) + pct;
    if (pct >= PASS) stat.passed += 1;
    if (!units.has(unitId)) units.set(unitId, 0);
    if (pct >= PASS && CORE_PARTS.includes(part as ReportPart)) units.set(unitId, (units.get(unitId) ?? 0) + 1);
  }
  for (const k of REPORT_PARTS) {
    if (parts[k].tried) parts[k].avg = Math.round(sums[k] / parts[k].tried);
  }

  let weakest: ReportPart | null = null;
  for (const k of CORE_PARTS) {
    if (!parts[k].tried) continue;
    if (weakest === null || parts[k].avg < parts[weakest].avg) weakest = k;
  }
  if (weakest && parts[weakest].avg >= 85) weakest = null;

  const inProgress = [...units.entries()]
    .filter(([, done]) => done < CORE_PARTS.length)
    .map(([unitId, done]) => ({ unitId, done }))
    .slice(0, 6);

  const byTag: Record<string, number> = {};
  for (const m of mistakes) {
    const q = (m.q ?? {}) as Record<string, unknown>;
    const tag = typeof q.tag === "string" ? q.tag : "other";
    byTag[tag] = (byTag[tag] ?? 0) + 1;
  }
  const examples = [...mistakes]
    .sort((a, b) => Number(b.wrong ?? 0) - Number(a.wrong ?? 0))
    .slice(0, 5)
    .map((m) => {
      const q = (m.q ?? {}) as Record<string, unknown>;
      return {
        prompt: String(q.listen ? q.speak ?? q.prompt ?? "" : q.prompt ?? "").slice(0, 120),
        answer: String(q.answer ?? "").slice(0, 120),
        tag: String(q.tag ?? ""),
        wrong: Number(m.wrong ?? 1),
      };
    });

  return {
    studyDays,
    activeDays7: last7.filter(([, xp]) => xp > 0).length,
    xp7: last7.reduce((s, [, xp]) => s + xp, 0),
    minutes7: last7.reduce((s, [d]) => s + (Number(minutes[d] ?? 0) || 0), 0),
    minutesToday: Number(minutes[today] ?? 0) || 0,
    unitsDone: [...units.values()].filter((d) => d >= CORE_PARTS.length).length,
    unitsStarted: units.size,
    parts,
    weakest,
    inProgress,
    mistakes: { total: mistakes.length, byTag, examples },
  };
}
