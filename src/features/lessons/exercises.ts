import type { WordEntry } from "@/types/app";
import type { Dialogue, LessonUnit, SoundGroup } from "@/data/lessons";
import { getLessonUnits } from "@/data/lessons";

/**
 * Bộ sinh bài tập cho phần Bài Học và Đấu Trường.
 * Dùng bộ sinh số ngẫu nhiên có "hạt giống" để mọi bé trong một trận đấu nhận đúng cùng bộ câu hỏi.
 */

export type QuestionTag = "vocab" | "grammar" | "sound" | "listening" | "reading";

export interface ChoiceQuestion {
  kind: "choice";
  tag: QuestionTag;
  /** Dòng hỏi chính (tiếng Anh hoặc tiếng Việt) */
  prompt: string;
  /** Dòng gợi ý phụ */
  hint?: string;
  emoji?: string;
  /** Đọc to câu/từ này khi bấm loa */
  speak?: string;
  options: string[];
  answer: string;
  /** Giải thích sau khi trả lời */
  explainVi?: string;
  /** Bài nghe: giấu chữ, chỉ cho nghe (hiện chữ sau khi trả lời) */
  listen?: boolean;
}

export interface OrderQuestion {
  kind: "order";
  tag: QuestionTag;
  prompt: string;
  hint?: string;
  tokens: string[];
  answer: string;
  speak?: string;
}

export interface SpellQuestion {
  kind: "spell";
  tag: QuestionTag;
  prompt: string;
  emoji?: string;
  hint?: string;
  letters: string[];
  answer: string;
  speak: string;
}

export type Question = ChoiceQuestion | OrderQuestion | SpellQuestion;

/* ---------------- Ngẫu nhiên có hạt giống ---------------- */

export type Rng = () => number;

function hashString(s: string): number {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

export function seededRng(seed: string): Rng {
  let a = hashString(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pick<T>(items: readonly T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

function uniq(list: string[]): string[] {
  const seen = new Set<string>();
  return list.filter((x) => {
    const k = x.trim().toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/* ---------------- Từ vựng ---------------- */

function otherWords(word: WordEntry, pool: WordEntry[], rng: Rng, n: number): WordEntry[] {
  const out: WordEntry[] = [];
  const usedW = new Set([word.word.toLowerCase()]);
  const usedM = new Set([word.meaningVi.toLowerCase()]);
  for (const w of shuffle(pool, rng)) {
    if (usedW.has(w.word.toLowerCase()) || usedM.has(w.meaningVi.toLowerCase())) continue;
    usedW.add(w.word.toLowerCase());
    usedM.add(w.meaningVi.toLowerCase());
    out.push(w);
    if (out.length === n) break;
  }
  return out;
}

/** Nhìn từ tiếng Anh → chọn nghĩa */
export function meaningQuestion(word: WordEntry, pool: WordEntry[], rng: Rng): ChoiceQuestion {
  const others = otherWords(word, pool, rng, 3);
  return {
    kind: "choice",
    tag: "vocab",
    prompt: word.word,
    hint: "Từ này nghĩa là gì?",
    emoji: undefined,
    speak: word.word,
    options: shuffle([word.meaningVi, ...others.map((w) => w.meaningVi)], rng),
    answer: word.meaningVi,
    explainVi: `${word.word} ${word.ipaUk} = ${word.meaningVi}`,
  };
}

/** Nhìn hình + nghĩa → chọn từ tiếng Anh */
export function reverseQuestion(word: WordEntry, pool: WordEntry[], rng: Rng): ChoiceQuestion {
  const others = otherWords(word, pool, rng, 3);
  return {
    kind: "choice",
    tag: "vocab",
    prompt: word.meaningVi,
    hint: "Chọn từ tiếng Anh đúng",
    emoji: word.emoji,
    options: shuffle([word.word, ...others.map((w) => w.word)], rng),
    answer: word.word,
    explainVi: `${word.meaningVi} = ${word.word}`,
  };
}

/** Nghe/nhìn rồi ghép chữ cái thành từ */
export function spellQuestion(word: WordEntry, rng: Rng): SpellQuestion | null {
  const clean = word.word.trim();
  if (!/^[a-zA-Z' -]{2,14}$/.test(clean)) return null;
  const letters = clean.replace(/[ -]/g, "").split("");
  return {
    kind: "spell",
    tag: "vocab",
    prompt: word.meaningVi,
    emoji: word.emoji,
    hint: "Nghe rồi bấm chữ cái để ghép thành từ",
    letters: shuffle(letters, rng),
    answer: clean,
    speak: clean,
  };
}

/* ---------------- Mẫu câu ---------------- */

const firstWord = (s: string) => s.trim().split(/\s+/)[0]?.toLowerCase() ?? "";

/** Đọc câu hỏi → chọn câu đáp đúng */
export function replyQuestion(d: Dialogue, foreignAnswers: string[], rng: Rng): ChoiceQuestion {
  const [qEn, aEn, qVi, aVi, wrong] = d;
  const extra = shuffle(
    foreignAnswers.filter((a) => firstWord(a) !== firstWord(aEn) && a !== wrong),
    rng
  ).slice(0, 1);
  return {
    kind: "choice",
    tag: "grammar",
    prompt: qEn,
    hint: `${qVi} — Chọn câu đáp đúng`,
    speak: qEn,
    options: shuffle(uniq([aEn, wrong, ...extra]), rng),
    answer: aEn,
    explainVi: `${aEn} = ${aVi}`,
  };
}

function tokens(sentence: string): string[] {
  return sentence.trim().split(/\s+/);
}

/** Xếp các từ thành câu đúng */
export function orderQuestion(d: Dialogue, useQuestion: boolean, rng: Rng): OrderQuestion | null {
  const [qEn, aEn, qVi, aVi] = d;
  const sentence = useQuestion ? qEn : aEn;
  const t = tokens(sentence);
  if (t.length < 3 || t.length > 9) return null;
  let shuffled = shuffle(t, rng);
  for (let i = 0; i < 4 && shuffled.join(" ") === sentence; i++) shuffled = shuffle(t, rng);
  return {
    kind: "order",
    tag: "grammar",
    prompt: useQuestion ? qVi : aVi,
    hint: useQuestion ? "Xếp thành câu hỏi đúng" : `Trả lời câu: "${qEn}"`,
    tokens: shuffled,
    answer: sentence,
    speak: sentence,
  };
}

/* ---------------- Phát âm ---------------- */

export function classifyQuestion(item: string, groups: SoundGroup[], kindLabel: string, rng: Rng): ChoiceQuestion {
  const group = groups.find(([, items]) => items.includes(item));
  const isSentence = item.includes(" ");
  return {
    kind: "choice",
    tag: "sound",
    prompt: item,
    hint: isSentence ? `Câu này đọc với ngữ điệu nào? (${kindLabel})` : `Từ này thuộc nhóm nào? (${kindLabel})`,
    speak: item,
    options: shuffle(
      groups.map(([label]) => label),
      rng
    ),
    answer: group?.[0] ?? groups[0][0],
  };
}

/* ---------------- Nghe ---------------- */

const withEmoji = (w: WordEntry) => (w.emoji ? `${w.emoji} ${w.word}` : w.word);

/** Nghe một từ → chọn từ (kèm hình) */
export function listenWordQuestion(word: WordEntry, pool: WordEntry[], rng: Rng): ChoiceQuestion {
  const others = otherWords(word, pool, rng, 3);
  return {
    kind: "choice",
    tag: "listening",
    listen: true,
    prompt: word.word,
    hint: "🎧 Nghe rồi chọn từ em nghe được",
    speak: word.word,
    options: shuffle([withEmoji(word), ...others.map(withEmoji)], rng),
    answer: withEmoji(word),
    explainVi: `${word.word} = ${word.meaningVi}`,
  };
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Nghe câu ví dụ → chọn từ còn thiếu */
export function listenMissingQuestion(word: WordEntry, pool: WordEntry[], rng: Rng): ChoiceQuestion | null {
  const sentence = word.examples[0]?.en;
  if (!sentence) return null;
  const re = new RegExp(`\\b${escapeRegExp(word.word)}\\b`, "i");
  if (!re.test(sentence)) return null;
  const others = otherWords(word, pool, rng, 3);
  return {
    kind: "choice",
    tag: "listening",
    prompt: sentence.replace(re, "_____"),
    hint: "🎧 Nghe câu rồi chọn từ còn thiếu",
    speak: sentence,
    options: shuffle([word.word, ...others.map((w) => w.word)], rng),
    answer: word.word,
    explainVi: `${sentence} — ${word.examples[0].vi}`,
  };
}

/** Nghe câu hỏi (không nhìn chữ) → chọn câu đáp đúng */
export function listenReplyQuestion(d: Dialogue, foreignAnswers: string[], rng: Rng): ChoiceQuestion {
  const q = replyQuestion(d, foreignAnswers, rng);
  return { ...q, tag: "listening", listen: true, hint: "🎧 Nghe câu hỏi rồi chọn câu đáp đúng" };
}

/* ---------------- Đọc hiểu ---------------- */

export function readingQuestions(unit: LessonUnit, rng: Rng): Question[] {
  const passage = unit.reading;
  if (!passage) return [];
  const out: Question[] = passage.questions.map(([question, answer, ...wrong]) => ({
    kind: "choice" as const,
    tag: "reading" as const,
    prompt: question,
    hint: "📖 Đọc bài rồi chọn câu trả lời đúng",
    speak: question,
    options: shuffle([answer, ...wrong], rng),
    answer,
  }));
  // Thêm 2 câu xếp lại câu trong bài
  const lines = shuffle(
    passage.lines.filter(([en]) => {
      const n = en.split(/\s+/).length;
      return n >= 4 && n <= 9 && !en.includes('"');
    }),
    rng
  ).slice(0, 2);
  for (const [en, vi] of lines) {
    let t = shuffle(en.split(/\s+/), rng);
    for (let i = 0; i < 4 && t.join(" ") === en; i++) t = shuffle(en.split(/\s+/), rng);
    out.push({ kind: "order", tag: "reading", prompt: vi, hint: "Xếp lại câu có trong bài đọc", tokens: t, answer: en, speak: en });
  }
  return out;
}

/* ---------------- Bộ câu hỏi cho từng phần ---------------- */

function foreignAnswersFor(unit: LessonUnit): string[] {
  return getLessonUnits(unit.grade)
    .filter((u) => u.id !== unit.id)
    .flatMap((u) => u.lesson.grammar.dialogues.map((d) => d[1]));
}

export function buildVocabPractice(unit: LessonUnit, rng: Rng = Math.random): Question[] {
  const words = unit.deck.words;
  const out: Question[] = [];
  shuffle(words, rng).forEach((w, i) => {
    if (i % 3 === 0) {
      const s = spellQuestion(w, rng);
      out.push(s ?? reverseQuestion(w, words, rng));
    } else if (i % 3 === 1) {
      out.push(reverseQuestion(w, words, rng));
    } else {
      out.push(meaningQuestion(w, words, rng));
    }
  });
  return out.slice(0, 10);
}

export function buildGrammarPractice(unit: LessonUnit, rng: Rng = Math.random): Question[] {
  const foreign = foreignAnswersFor(unit);
  const out: Question[] = [];
  unit.lesson.grammar.dialogues.forEach((d, i) => {
    out.push(replyQuestion(d, foreign, rng));
    const o = orderQuestion(d, i % 2 === 1, rng) ?? orderQuestion(d, i % 2 === 0, rng);
    if (o) out.push(o);
  });
  return out;
}

export function buildSoundPractice(unit: LessonUnit, kindLabel: string, rng: Rng = Math.random): Question[] {
  const { groups } = unit.lesson.sound;
  const items = groups.flatMap(([, list]) => list);
  return shuffle(items, rng)
    .slice(0, 8)
    .map((item) => classifyQuestion(item, groups, kindLabel, rng));
}

export function buildListeningPractice(unit: LessonUnit, rng: Rng = Math.random): Question[] {
  const words = unit.deck.words;
  const out: Question[] = [];
  const picked = shuffle(words, rng);
  picked.slice(0, 4).forEach((w) => out.push(listenWordQuestion(w, words, rng)));
  let missing = 0;
  for (const w of picked.slice(4).concat(picked.slice(0, 4))) {
    if (missing >= 3) break;
    const q = listenMissingQuestion(w, words, rng);
    if (q) {
      out.push(q);
      missing++;
    }
  }
  const foreign = foreignAnswersFor(unit);
  unit.lesson.grammar.dialogues.forEach((d) => out.push(listenReplyQuestion(d, foreign, rng)));
  return shuffle(out, rng).slice(0, 10);
}

export function buildReadingPractice(unit: LessonUnit, rng: Rng = Math.random): Question[] {
  return readingQuestions(unit, rng);
}

/** Bài kiểm tra cuối Unit: 12 câu trộn tất cả các phần */
export function buildUnitTest(unit: LessonUnit, kindLabel: string, rng: Rng = Math.random): Question[] {
  const vocab = buildVocabPractice(unit, rng).slice(0, 3);
  const grammar = buildGrammarPractice(unit, rng).slice(0, 3);
  const sound = buildSoundPractice(unit, kindLabel, rng).slice(0, 2);
  const listening = buildListeningPractice(unit, rng).slice(0, 2);
  const reading = readingQuestions(unit, rng)
    .filter((q) => q.kind === "choice")
    .slice(0, 2);
  return [...shuffle([...vocab, ...grammar, ...sound, ...listening], rng), ...reading];
}

/**
 * Đề thi đấu: chỉ câu trắc nghiệm để công bằng về tốc độ.
 * Cùng hạt giống + cùng lớp → cùng một đề.
 */
export function buildArenaQuestions(seed: string, grade: number, count = 10, kindLabel = "Phát âm"): ChoiceQuestion[] {
  const rng = seededRng(seed);
  const units = getLessonUnits(grade);
  if (units.length === 0) return [];
  const out: ChoiceQuestion[] = [];
  const usedPrompts = new Set<string>();
  let guard = 0;
  while (out.length < count && guard++ < count * 20) {
    const unit = pick(units, rng);
    const roll = rng();
    let q: ChoiceQuestion;
    if (roll < 0.25) {
      q = meaningQuestion(pick(unit.deck.words, rng), unit.deck.words, rng);
    } else if (roll < 0.45) {
      q = reverseQuestion(pick(unit.deck.words, rng), unit.deck.words, rng);
    } else if (roll < 0.7) {
      q = replyQuestion(pick(unit.lesson.grammar.dialogues, rng), foreignAnswersFor(unit), rng);
    } else if (roll < 0.88) {
      q = listenWordQuestion(pick(unit.deck.words, rng), unit.deck.words, rng);
    } else {
      const items = unit.lesson.sound.groups.flatMap(([, l]) => l);
      q = classifyQuestion(pick(items, rng), unit.lesson.sound.groups, kindLabel, rng);
    }
    if (q.options.length < 2 || usedPrompts.has(q.prompt)) continue;
    usedPrompts.add(q.prompt);
    out.push(q);
  }
  return out;
}

/** Điểm một câu đấu trường: đúng 100 điểm + thưởng tốc độ tới 50 điểm (trả lời trong 3 giây) */
export function arenaPoints(correct: boolean, ms: number): number {
  if (!correct) return 0;
  const sec = ms / 1000;
  const bonus = sec <= 3 ? 50 : sec >= 15 ? 0 : Math.round(50 * (1 - (sec - 3) / 12));
  return 100 + bonus;
}

export const ARENA_MAX_PER_QUESTION = 150;
