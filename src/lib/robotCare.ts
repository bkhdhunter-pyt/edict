/**
 * Bảo dưỡng rô-bốt hệ Kim (theo Bách khoa 36 loài): mỗi ngày em lau gỉ, đánh bóng, sạc pin
 * và giải một câu đố logic nhỏ. Xong một buổi: +2 năng lượng; cứ 3 buổi thêm 1 Bánh Răng Bạc.
 * Câu đố sinh theo ngày nên máy chủ và trình duyệt ra cùng một đề.
 */

export type CareStep = "rust" | "polish" | "charge";

export const CARE_STEPS: { id: CareStep; vi: string; en: string; emoji: string }[] = [
  { id: "rust", vi: "Lau gỉ", en: "Clean", emoji: "🧽" },
  { id: "polish", vi: "Đánh bóng", en: "Polish", emoji: "✨" },
  { id: "charge", vi: "Sạc pin", en: "Charge", emoji: "🔋" },
];

export const ROBOT_CARE_ENERGY = 2;
export const GEAR_EVERY = 3;

export interface RobotCare {
  /** Ngày (giờ Việt Nam) của buổi đang làm */
  date: string;
  steps: CareStep[];
  solved: boolean;
  /** Số buổi đã hoàn thành từ trước tới nay */
  sessions: number;
}

export interface LogicPuzzle {
  questionVi: string;
  /** Dãy hiển thị, phần tử cuối là "?" */
  sequence: string[];
  options: string[];
  answer: number;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: string): () => number {
  let x = hash(seed) || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}

function shuffleWithAnswer(correct: string, wrong: string[], r: () => number): { options: string[]; answer: number } {
  const opts = [correct, ...wrong.filter((w) => w !== correct).slice(0, 2)];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return { options: opts, answer: opts.indexOf(correct) };
}

const COLORS = ["red", "blue", "green", "yellow", "pink", "orange"];
const SHAPES = ["🔺", "🟦", "🟡", "⭐", "❤️", "🌙"];
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** Câu đố logic của ngày: tìm quy luật dãy (số, màu tiếng Anh, hình) */
export function dailyPuzzle(seed: string): LogicPuzzle {
  const r = rng(seed);
  const kind = Math.floor(r() * 4);
  if (kind === 0) {
    // Dãy số cộng đều
    const step = 1 + Math.floor(r() * 4);
    const start = 1 + Math.floor(r() * 6);
    const seq = [0, 1, 2, 3].map((i) => start + i * step);
    const ans = start + 4 * step;
    return {
      questionVi: "Rô-bốt cần số tiếp theo để mở khoá. Số nào điền vào dấu ?",
      sequence: [...seq.map(String), "?"],
      ...shuffleWithAnswer(String(ans), [String(ans + 1), String(ans - 1)], r),
    };
  }
  if (kind === 1) {
    // Màu lặp lại AB hoặc ABC
    const n = r() < 0.5 ? 2 : 3;
    const pick = [...COLORS].sort(() => r() - 0.5).slice(0, n);
    const len = 5;
    const seq = Array.from({ length: len }, (_, i) => pick[i % n]);
    const ans = pick[len % n];
    return {
      questionVi: "Đèn của rô-bốt nháy theo quy luật màu. Màu tiếp theo là gì? (đọc bằng tiếng Anh)",
      sequence: [...seq, "?"],
      ...shuffleWithAnswer(ans, COLORS.filter((c) => c !== ans).sort(() => r() - 0.5), r),
    };
  }
  if (kind === 2) {
    // Số đếm tiếng Anh nhảy 2
    const start = Math.floor(r() * 4);
    const seq = [0, 1, 2].map((i) => NUMBER_WORDS[start + i * 2]);
    const ans = NUMBER_WORDS[start + 6];
    return {
      questionVi: "Rô-bốt đếm bằng tiếng Anh, mỗi lần nhảy 2. Số tiếp theo là gì?",
      sequence: [...seq, "?"],
      ...shuffleWithAnswer(ans, [NUMBER_WORDS[start + 5], NUMBER_WORDS[start + 7]], r),
    };
  }
  // Hình lặp lại AAB / ABB
  const pick = [...SHAPES].sort(() => r() - 0.5).slice(0, 2);
  const unit = r() < 0.5 ? [pick[0], pick[0], pick[1]] : [pick[0], pick[1], pick[1]];
  const seq = Array.from({ length: 5 }, (_, i) => unit[i % 3]);
  const ans = unit[5 % 3];
  const other = ans === pick[0] ? pick[1] : pick[0];
  const third = SHAPES.find((s) => !pick.includes(s)) ?? "🟢";
  return {
    questionVi: "Bánh răng phải lắp theo đúng quy luật hình. Hình tiếp theo là gì?",
    sequence: [...seq, "?"],
    ...shuffleWithAnswer(ans, [other, third], r),
  };
}

/** Trạng thái buổi bảo dưỡng của hôm nay (buổi cũ của ngày trước được xoá bước, giữ số buổi) */
export function careForToday(care: RobotCare | undefined, today: string): RobotCare {
  if (care && care.date === today) return care;
  return { date: today, steps: [], solved: false, sessions: care?.sessions ?? 0 };
}

export function careDone(care: RobotCare): boolean {
  return care.solved && CARE_STEPS.every((s) => care.steps.includes(s.id));
}

/** Mã rô-bốt là UUID ngẫu nhiên nên mỗi bạn rô-bốt có đề riêng mỗi ngày */
export function puzzleSeed(robotId: string, today: string): string {
  return `${robotId}:${today}`;
}

/** Gửi cho trình duyệt: không kèm đáp án */
export function publicPuzzle(p: LogicPuzzle): Omit<LogicPuzzle, "answer"> {
  return { questionVi: p.questionVi, sequence: p.sequence, options: p.options };
}
