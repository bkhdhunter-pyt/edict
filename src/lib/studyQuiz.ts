/**
 * Học Bài từ tài liệu: kiểu dữ liệu, chọn câu cho mỗi lượt học (xáo trộn, ưu tiên câu
 * hay sai / đến hạn ôn), lịch ôn lại 1–3–7–14–30 ngày và bộ tạo câu hỏi dự phòng khi
 * chưa có AI. Dùng chung cho máy chủ và trình duyệt.
 */

export type StudyLevel = "biet" | "hieu" | "vandung";
export type StudyQType = "mcq" | "tf" | "fill";
export type StudyDifficulty = "de" | "vua" | "kho";

export const LEVEL_INFO: Record<StudyLevel, { vi: string; en: string; emoji: string; hint: string }> = {
  biet: { vi: "Biết", en: "Remember", emoji: "🌱", hint: "Nhớ được thông tin trong bài" },
  hieu: { vi: "Hiểu", en: "Understand", emoji: "🌿", hint: "Giải thích được vì sao" },
  vandung: { vi: "Vận dụng", en: "Apply", emoji: "🌳", hint: "Dùng kiến thức cho tình huống mới" },
};

export const DIFFICULTY_VI: Record<StudyDifficulty, string> = { de: "Dễ", vua: "Vừa", kho: "Thử thách" };

export interface StudyQuestion {
  id: string;
  type: StudyQType;
  level: StudyLevel;
  question: string;
  options: string[];
  answer: number;
  explanationVi: string;
  /** Một mẩu tiếng Anh nhỏ đi kèm lời giải (từ vựng, cách nói) */
  englishTip?: string;
  /** Câu trích trong tài liệu làm bằng chứng */
  quote?: string;
  /** Kiến thức / kỹ năng câu này luyện (vd "Giới từ chỉ nơi chốn") */
  skill?: string;
  /** Gợi ý nhỏ trước khi chọn đáp án */
  hint?: string;
}

export interface StudyVocab {
  en: string;
  vi: string;
}

/** Kết quả máy chủ trả về sau khi đọc tài liệu */
export interface StudyPack {
  title: string;
  subject: string;
  language: "vi" | "en" | "mixed";
  summaryVi: string;
  keyPoints: string[];
  vocab: StudyVocab[];
  questions: StudyQuestion[];
  /** Nội dung chữ (hoặc ghi chú ý chính với PDF/ảnh) để lần sau tạo câu hỏi mới mà không cần tải lại */
  source: string;
  /** Câu hỏi do bộ tạo đơn giản làm ra (không có AI) */
  offline?: boolean;
}

/** Hộp ghi nhớ (Leitner): 0 = mới sai / chưa thuộc, 5 = đã nhớ lâu */
export interface QStat {
  seen: number;
  right: number;
  wrong: number;
  box: number;
  /** Ngày nên ôn lại (YYYY-MM-DD) */
  due: string;
}

export interface StudyDoc extends Omit<StudyPack, "offline"> {
  id: string;
  createdAt: number;
  offline?: boolean;
  stats: Record<string, QStat>;
  runs: number;
  /** Điểm cao nhất (%) */
  best: number;
  lastRun?: string;
  /** Số lần đã tạo câu hỏi (lần đầu = 1) */
  generations: number;
}

/** Ôn lại sau 1, 3, 7, 14, 30 ngày; trả lời sai thì về hộp 0 và ôn ngay lượt sau */
export const REVIEW_DAYS = [1, 3, 7, 14, 30] as const;
export const RUN_SIZE = 10;
export const PACK_SIZE = 15;
export const MAX_SOURCE_CHARS = 24_000;
export const MAX_UPLOAD_BYTES = 3_200_000;

/* ---------- Ngẫu nhiên có hạt giống ---------- */

function hashText(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRandom(seed: string): () => number {
  let a = hashText(seed) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function questionId(text: string): string {
  return `q${hashText(text.trim().toLowerCase()).toString(36)}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/* ---------- Ghi nhớ ---------- */

export function updateStat(stat: QStat | undefined, correct: boolean, today: string): QStat {
  const s: QStat = stat ? { ...stat } : { seen: 0, right: 0, wrong: 0, box: 0, due: today };
  s.seen += 1;
  if (correct) {
    s.right += 1;
    s.box = Math.min(REVIEW_DAYS.length, s.box + 1);
    s.due = addDays(today, REVIEW_DAYS[s.box - 1]);
  } else {
    s.wrong += 1;
    s.box = 0;
    s.due = today;
  }
  return s;
}

/** Số câu cần ôn hôm nay (đã học, đến hạn) */
export function dueCount(doc: StudyDoc, today: string): number {
  return doc.questions.filter((q) => {
    const s = doc.stats[q.id];
    return s && s.seen > 0 && s.due <= today;
  }).length;
}

/** Tỉ lệ câu đã nhớ (hộp ≥ 2) theo từng mức Biết / Hiểu / Vận dụng */
export function masteryByLevel(doc: StudyDoc): Record<StudyLevel, { total: number; learned: number }> {
  const out: Record<StudyLevel, { total: number; learned: number }> = {
    biet: { total: 0, learned: 0 },
    hieu: { total: 0, learned: 0 },
    vandung: { total: 0, learned: 0 },
  };
  for (const q of doc.questions) {
    const m = out[q.level] ?? out.biet;
    m.total += 1;
    if ((doc.stats[q.id]?.box ?? 0) >= 2) m.learned += 1;
  }
  return out;
}

export interface RunQuestion extends StudyQuestion {
  /** Lần đầu gặp câu này */
  fresh: boolean;
  /** Câu từng làm sai, quay lại để ôn */
  retry: boolean;
}

/**
 * Chọn câu cho một lượt học: câu sai/đến hạn trước, rồi câu mới, rồi câu đã thuộc lâu nhất.
 * Thứ tự câu và thứ tự đáp án đều được xáo lại mỗi lượt.
 */
export function pickRun(doc: StudyDoc, today: string, seed: string, size = RUN_SIZE): RunQuestion[] {
  const rand = seededRandom(seed);
  const retry: StudyQuestion[] = [];
  const fresh: StudyQuestion[] = [];
  const rest: StudyQuestion[] = [];
  for (const q of doc.questions) {
    const s = doc.stats[q.id];
    if (!s || s.seen === 0) fresh.push(q);
    else if (s.due <= today) retry.push(q);
    else rest.push(q);
  }
  const restSorted = shuffled(rest, rand).sort((a, b) => (doc.stats[a.id].due < doc.stats[b.id].due ? -1 : 1));
  const chosen = [...shuffled(retry, rand), ...shuffled(fresh, rand), ...restSorted].slice(0, size);
  return shuffled(chosen, rand).map((q) => {
    const s = doc.stats[q.id];
    const base = { ...q, fresh: !s || s.seen === 0, retry: Boolean(s && s.seen > 0 && s.wrong > 0 && s.box === 0) };
    if (q.type === "tf") return base;
    const order = shuffled(
      q.options.map((_, i) => i),
      rand
    );
    return { ...base, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
  });
}

/* ---------- Kiểm tra dữ liệu AI trả về ---------- */

const clean = (v: unknown, max: number): string =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

export function sanitizeQuestions(raw: unknown, avoid: ReadonlySet<string> = new Set()): StudyQuestion[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: StudyQuestion[] = [];
  for (const item of raw) {
    const r = item as Record<string, unknown>;
    const question = clean(r.question, 400);
    const options = Array.isArray(r.options) ? r.options.map((o) => clean(o, 160)).filter(Boolean) : [];
    const answer = Number(r.answer);
    if (!question || options.length < 2 || options.length > 4) continue;
    if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) continue;
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) continue;
    const id = questionId(question);
    if (seen.has(id) || avoid.has(id)) continue;
    seen.add(id);
    const type: StudyQType = r.type === "tf" || r.type === "fill" ? r.type : "mcq";
    const level: StudyLevel = r.level === "hieu" || r.level === "vandung" ? r.level : "biet";
    out.push({
      id,
      type: options.length === 2 && type !== "fill" ? "tf" : type,
      level,
      question,
      options,
      answer,
      explanationVi: clean(r.explanationVi, 600) || "Em xem lại đoạn này trong tài liệu nhé.",
      englishTip: clean(r.englishTip, 200) || undefined,
      quote: clean(r.quote, 240) || undefined,
      skill: clean(r.skill, 60) || undefined,
      hint: clean(r.hint, 200) || undefined,
    });
  }
  return out;
}

/* ---------- Bộ tạo câu hỏi dự phòng (không cần AI) ---------- */

const VI_MARKS = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/gi;

export function detectLanguage(text: string): "vi" | "en" | "mixed" {
  const sample = text.slice(0, 6000);
  const letters = (sample.match(/\p{L}/gu) ?? []).length || 1;
  const marks = (sample.match(VI_MARKS) ?? []).length;
  const ratio = marks / letters;
  if (ratio > 0.06) return "vi";
  if (ratio > 0.015) return "mixed";
  return "en";
}

const STOP = new Set(
  (
    "the and that this with from have were they their there which about would could should these those into than then them what when where while because being other after before also only many most some such very your just more much will been does here over under each every like make made through between becomes become another always never often again still using until people things thing " +
    "những trong được không người nhưng cũng với của các một này đã đang sẽ cho khi thì là và có để từ theo như nhiều rằng mình chúng chỉ lại hơn rất nên vào ra đến"
  ).split(" ")
);

function sentencesOf(text: string): string[] {
  const parts = text
    .replace(/\r/g, "")
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 35 && s.length <= 220 && /\p{L}{2}/u.test(s));
  return [...new Set(parts)];
}

interface Blank {
  word: string;
  kind: "num" | "name" | "word";
}

function blanksOf(sentence: string, vi: boolean): Blank[] {
  const out: Blank[] = [];
  const tokens = sentence.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? [];
  const isCap = (t: string) => /^\p{Lu}/u.test(t);
  const isWord = (t: string) => /^\p{Ll}[\p{L}'’-]*$/u.test(t) && !STOP.has(t.toLowerCase());
  tokens.forEach((t, i) => {
    if (/^\d[\d.,]*$/.test(t)) out.push({ word: t, kind: "num" });
  });
  if (vi) {
    // Tiếng Việt: mỗi tiếng là một âm tiết, nên khoét cả cụm (tên riêng nhiều tiếng, từ ghép 2 tiếng)
    for (let i = 1; i < tokens.length; i++) {
      if (!isCap(tokens[i]) || isCap(tokens[i - 1])) continue;
      let j = i;
      while (j + 1 < tokens.length && isCap(tokens[j + 1])) j++;
      const name = tokens.slice(i, j + 1).join(" ");
      if (name.length >= 3 && sentence.includes(name)) out.push({ word: name, kind: "name" });
    }
    for (let i = 0; i + 1 < tokens.length; i++) {
      const pair = `${tokens[i]} ${tokens[i + 1]}`;
      if (isWord(tokens[i]) && isWord(tokens[i + 1]) && pair.length >= 6 && sentence.includes(pair)) out.push({ word: pair, kind: "word" });
    }
    return out;
  }
  tokens.forEach((t, i) => {
    if (/^\d/.test(t)) return;
    if (i > 0 && isCap(t) && t.length >= 3) out.push({ word: t, kind: "name" });
    else if (t.length >= 5 && !STOP.has(t.toLowerCase())) out.push({ word: t, kind: "word" });
  });
  return out;
}

function numberDistractors(word: string, rand: () => number): string[] {
  const n = Number(word.replace(/[.,]/g, ""));
  if (!Number.isFinite(n)) return [];
  const steps = n >= 1000 ? [1, -1, 10, -10, 2] : n >= 100 ? [10, -10, 5, 20, -20] : [1, -1, 2, 3, -2];
  const opts = new Set<string>();
  for (const s of shuffled(steps, rand)) {
    const v = n + s;
    if (v >= 0 && v !== n) opts.add(String(v));
    if (opts.size >= 3) break;
  }
  return [...opts];
}

/** Tạo bộ câu hỏi đơn giản từ chữ trong tài liệu: điền vào chỗ trống + đúng/sai */
export function offlinePack(text: string, title: string, seed: string, avoid: ReadonlySet<string> = new Set()): StudyPack {
  const rand = seededRandom(seed);
  const lang = detectLanguage(text);
  const sentences = sentencesOf(text);
  const pool = new Map<Blank["kind"], string[]>([
    ["num", []],
    ["name", []],
    ["word", []],
  ]);
  const vi = lang !== "en";
  // Tiếng Việt chưa tách từ được: chỉ dùng cụm 2 tiếng lặp lại ≥ 2 lần (thường là từ thật như "tài liệu", "kiến thức")
  const freq = new Map<string, number>();
  for (const s of sentences) for (const b of blanksOf(s, vi)) freq.set(b.word.toLowerCase(), (freq.get(b.word.toLowerCase()) ?? 0) + 1);
  const usable = (b: Blank) => !vi || b.kind !== "word" || (freq.get(b.word.toLowerCase()) ?? 0) >= 2;
  for (const s of sentences) for (const b of blanksOf(s, vi)) if (usable(b)) pool.get(b.kind)!.push(b.word);
  // Bỏ từ trùng (không phân biệt hoa thường) để không có hai lựa chọn giống nhau
  for (const [k, list] of pool) {
    const seenLower = new Set<string>();
    pool.set(
      k,
      list.filter((w) => {
        const low = w.toLowerCase();
        if (seenLower.has(low)) return false;
        seenLower.add(low);
        return true;
      })
    );
  }

  const tf = lang === "en" ? ["True", "False"] : ["Đúng", "Sai"];
  const questions: StudyQuestion[] = [];
  const used = new Set<string>();
  for (const [i, s] of shuffled(sentences, rand).entries()) {
    if (questions.length >= PACK_SIZE) break;
    const candidates = blanksOf(s, vi).filter((b) => usable(b) && !used.has(b.word.toLowerCase()));
    if (candidates.length === 0) continue;
    // Ưu tiên số và tên riêng (thông tin dễ kiểm tra), rồi tới từ dài
    const pick =
      candidates.find((b) => b.kind === "num") ??
      candidates.find((b) => b.kind === "name") ??
      [...candidates].sort((a, b) => b.word.length - a.word.length)[0];
    const others =
      pick.kind === "num"
        ? numberDistractors(pick.word, rand)
        : shuffled(
            (pool.get(pick.kind) ?? []).filter((w) => w.toLowerCase() !== pick.word.toLowerCase()),
            rand
          ).slice(0, 3);
    if (others.length === 0) continue;
    used.add(pick.word.toLowerCase());
    const quote = s.length > 230 ? `${s.slice(0, 227)}…` : s;
    const asTf = i % 3 === 2 || others.length < 3;
    let q: StudyQuestion;
    if (asTf) {
      const isTrue = rand() < 0.5;
      const shown = isTrue ? s : s.replace(pick.word, others[0]);
      q = {
        id: "",
        type: "tf",
        level: "hieu",
        question: lang === "en" ? `True or false: “${shown}”` : `Đúng hay sai: “${shown}”`,
        options: tf,
        answer: isTrue ? 0 : 1,
        explanationVi: isTrue
          ? "Câu này đúng y như trong tài liệu."
          : `Câu này sai: trong tài liệu là “${pick.word}”, không phải “${others[0]}”.`,
        quote,
      };
    } else {
      const blanked = s.replace(pick.word, "_____");
      const options = shuffled([pick.word, ...others.slice(0, 3)], rand);
      q = {
        id: "",
        type: "fill",
        level: "biet",
        question: lang === "en" ? `Fill in the blank: “${blanked}”` : `Điền vào chỗ trống: “${blanked}”`,
        options,
        answer: options.indexOf(pick.word),
        explanationVi: `Đáp án là “${pick.word}”. Em đọc lại câu gốc trong tài liệu nhé.`,
        englishTip: lang === "en" ? `🔤 Key word: ${pick.word}` : undefined,
        quote,
      };
    }
    q.id = questionId(q.question);
    if (!avoid.has(q.id)) questions.push(q);
  }

  const keyPoints = sentences
    .filter((s) => s.length >= 50)
    .slice(0, 6);
  return {
    title: title || "Tài liệu của em",
    subject: lang === "en" ? "Tiếng Anh" : "Bài học",
    language: lang,
    summaryVi: sentences.slice(0, 2).join(" ") || "Tài liệu ngắn.",
    keyPoints,
    vocab: [],
    questions,
    source: text.slice(0, MAX_SOURCE_CHARS),
    offline: true,
  };
}

/* ---------- Đọc chữ trong tệp .docx (máy chủ) ---------- */

/** Lấy chữ từ word/document.xml: mỗi đoạn (w:p) một dòng, bỏ thẻ XML */
export function docxXmlToText(xml: string): string {
  return xml
    .replace(/<w:tab\/>/g, " ")
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
