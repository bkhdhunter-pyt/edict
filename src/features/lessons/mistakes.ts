import type { MistakeEntry } from "@/types/app";
import { shuffle, type Question, type QuestionTag } from "./exercises";

/** Giữ tối đa bấy nhiêu câu trong Sổ lỗi sai (câu cũ nhất bị bỏ) */
export const MAX_MISTAKES = 60;
/** Số câu mỗi lượt ôn */
export const REVIEW_SIZE = 10;

export const TAG_LABEL: Record<QuestionTag, string> = {
  vocab: "Từ vựng",
  grammar: "Mẫu câu",
  sound: "Phát âm",
  listening: "Nghe",
  reading: "Đọc hiểu",
};

/** Mã ổn định cho một câu hỏi (không phụ thuộc thứ tự đáp án) */
export function mistakeId(q: Question): string {
  const body = `${q.kind}|${q.tag}|${q.prompt}|${q.answer}`.toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < body.length; i++) {
    h ^= body.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** Ghi thêm các câu sai (câu đã có thì tăng số lần sai, đưa lên đầu) */
export function addMistakes(
  list: MistakeEntry[] | undefined,
  items: Array<{ q: Question; unitId: string; part: string }>,
  today: string
): MistakeEntry[] {
  const next = [...(list ?? [])];
  for (const { q, unitId, part } of items) {
    const id = mistakeId(q);
    const idx = next.findIndex((m) => m.id === id);
    if (idx >= 0) {
      const [old] = next.splice(idx, 1);
      next.unshift({ ...old, q, wrong: old.wrong + 1, at: today });
    } else {
      next.unshift({ id, unitId, part, q, wrong: 1, at: today });
    }
  }
  return next.slice(0, MAX_MISTAKES);
}

/** Bỏ các câu đã làm đúng khỏi sổ */
export function removeMistakes(list: MistakeEntry[] | undefined, ids: string[]): MistakeEntry[] {
  const drop = new Set(ids);
  return (list ?? []).filter((m) => !drop.has(m.id));
}

/** Lượt ôn: ưu tiên câu sai nhiều lần, rồi câu sai lâu nhất */
export function buildReviewQuiz(list: MistakeEntry[], size = REVIEW_SIZE): { entries: MistakeEntry[]; questions: Question[] } {
  const sorted = [...list].sort((a, b) => b.wrong - a.wrong || a.at.localeCompare(b.at));
  const entries = sorted.slice(0, size);
  const rng = Math.random;
  const questions = entries.map((m): Question => {
    const q = m.q;
    if (q.kind === "choice") return { ...q, options: shuffle(q.options, rng) };
    if (q.kind === "order") return { ...q, tokens: shuffle(q.tokens, rng) };
    return { ...q, letters: shuffle(q.letters, rng) };
  });
  return { entries, questions };
}

/** Đếm câu sai theo loại (cho trang Phụ huynh) */
export function countByTag(list: MistakeEntry[] | undefined): Partial<Record<QuestionTag, number>> {
  const out: Partial<Record<QuestionTag, number>> = {};
  for (const m of list ?? []) {
    const tag = m.q?.tag;
    if (tag) out[tag] = (out[tag] ?? 0) + 1;
  }
  return out;
}
