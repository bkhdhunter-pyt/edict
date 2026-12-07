"use client";

import React, { useMemo, useRef, useState } from "react";
import { BookOpen, ChevronLeft, Eye, EyeOff, Headphones, MessageSquareText, Mic, NotebookPen, ScrollText, Speech, Trophy, Volume2 } from "lucide-react";
import {
  LESSON_GRADES,
  SOUND_KIND_LABEL,
  getLessonUnits,
  lessonGradeFor,
  type LessonUnit,
} from "@/data/lessons";
import {
  buildGrammarPractice,
  buildListeningPractice,
  buildReadingPractice,
  buildSoundPractice,
  buildUnitTest,
  buildVocabPractice,
  type Question,
} from "./exercises";
import { QuizRunner, type QuizResult } from "./QuizRunner";
import { SpeakingPractice, SPEAK_PASS } from "./SpeakingPractice";
import { buildReviewQuiz, mistakeId, TAG_LABEL } from "./mistakes";
import type { MistakeEntry } from "@/types/app";
import { speakEnglishText } from "@/lib/sound";
import { scrollToSectionSoon } from "@/lib/scroll";

export type LessonPart = "vocab" | "grammar" | "sound" | "listening" | "reading" | "speaking" | "test";

/** XP gốc khi hoàn thành mỗi phần (đạt từ 60% trở lên) */
export const LESSON_XP: Record<LessonPart, number> = {
  vocab: 20,
  grammar: 20,
  sound: 15,
  listening: 15,
  reading: 20,
  speaking: 20,
  test: 30,
};
export const LESSON_PASS = 60;

interface LessonsPanelProps {
  learnerGrade?: number;
  soundEnabled: boolean;
  /** Điểm cao nhất (%) của từng phần: "g3-u1:vocab" → 90 */
  lessonScores: Record<string, number>;
  onLessonComplete: (unit: LessonUnit, part: LessonPart, percent: number) => void;
  /** Sổ lỗi sai */
  mistakes: MistakeEntry[];
  onMistake: (question: Question, unitId: string, part: string) => void;
  onMistakeFixed: (id: string) => void;
  onReviewFinished: (fixed: number, total: number) => void;
}

const PARTS: Array<{
  id: LessonPart;
  label: string;
  emoji: string;
  icon: React.ComponentType<{ className?: string }>;
  desc: string;
  /** Phần thêm: không bắt buộc để hoàn thành Unit (cần micro) */
  bonus?: boolean;
}> = [
  { id: "vocab", label: "Từ vựng", emoji: "📖", icon: BookOpen, desc: "Học từ, nghe đọc, ghép chữ" },
  { id: "grammar", label: "Mẫu câu", emoji: "💬", icon: MessageSquareText, desc: "Hỏi – đáp theo mẫu, xếp câu" },
  { id: "sound", label: "Phát âm", emoji: "🔊", icon: Mic, desc: "Nghe và phân biệt âm" },
  { id: "listening", label: "Nghe", emoji: "🎧", icon: Headphones, desc: "Nghe từ, nghe câu, nghe hỏi – đáp" },
  { id: "reading", label: "Đọc hiểu", emoji: "📜", icon: ScrollText, desc: "Đọc bài ngắn, trả lời câu hỏi" },
  { id: "speaking", label: "Luyện nói", emoji: "🎙️", icon: Speech, desc: "Nói theo mẫu câu (cần micro)", bonus: true },
  { id: "test", label: "Kiểm tra Unit", emoji: "🏆", icon: Trophy, desc: "12 câu tổng hợp" },
];

function stars(pct: number | undefined): string {
  if (pct === undefined) return "";
  if (pct >= 90) return "⭐⭐⭐";
  if (pct >= 75) return "⭐⭐";
  if (pct >= LESSON_PASS) return "⭐";
  return "";
}

const CORE_PARTS = PARTS.filter((p) => !p.bonus);

const SpeakBtn: React.FC<{ text: string; small?: boolean }> = ({ text, small }) => (
  <button
    type="button"
    onClick={() => speakEnglishText(text)}
    className={`clay-btn-ghost shrink-0 text-sky-600 ${small ? "p-1.5" : "p-2"}`}
    aria-label={`Nghe: ${text}`}
  >
    <Volume2 className={small ? "h-4 w-4" : "h-5 w-5"} />
  </button>
);

export const LessonsPanel: React.FC<LessonsPanelProps> = ({
  learnerGrade,
  soundEnabled,
  lessonScores,
  onLessonComplete,
  mistakes,
  onMistake,
  onMistakeFixed,
  onReviewFinished,
}) => {
  const [grade, setGrade] = useState<number>(lessonGradeFor(learnerGrade));
  const units = useMemo(() => getLessonUnits(grade), [grade]);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [part, setPart] = useState<LessonPart | null>(null);
  const [stage, setStage] = useState<"learn" | "quiz" | "result">("learn");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [showVi, setShowVi] = useState(false);

  const [review, setReview] = useState<{ questions: Question[]; stage: "quiz" | "result"; fixed: number; key: number } | null>(null);
  const reviewFixedRef = useRef(0);
  const reviewRef = useRef<HTMLDivElement>(null);
  const mistakeIds = useMemo(() => new Set(mistakes.map((m) => m.id)), [mistakes]);

  const unitRef = useRef<HTMLDivElement>(null);
  const lessonRef = useRef<HTMLDivElement>(null);

  const unit = units.find((u) => u.id === unitId) ?? null;
  const kindLabel = unit ? SOUND_KIND_LABEL[unit.lesson.sound.kind] : "";

  const openUnit = (id: string) => {
    setUnitId(id);
    setPart(null);
    scrollToSectionSoon(() => unitRef.current);
  };

  const buildFor = (u: LessonUnit, p: LessonPart): Question[] => {
    const label = SOUND_KIND_LABEL[u.lesson.sound.kind];
    if (p === "vocab") return buildVocabPractice(u);
    if (p === "grammar") return buildGrammarPractice(u);
    if (p === "sound") return buildSoundPractice(u, label);
    if (p === "listening") return buildListeningPractice(u);
    if (p === "reading") return buildReadingPractice(u);
    if (p === "speaking") return [];
    return buildUnitTest(u, label);
  };

  const openPart = (p: LessonPart) => {
    if (!unit) return;
    setPart(p);
    setResult(null);
    if (p === "test") {
      setQuestions(buildFor(unit, p));
      setRunKey((k) => k + 1);
      setStage("quiz");
    } else {
      setStage("learn");
    }
    scrollToSectionSoon(() => lessonRef.current);
  };

  const startQuiz = () => {
    if (!unit || !part) return;
    if (part === "speaking") {
      setResult(null);
      setRunKey((k) => k + 1);
      setStage("learn");
      scrollToSectionSoon(() => lessonRef.current);
      return;
    }
    setQuestions(buildFor(unit, part));
    setResult(null);
    setRunKey((k) => k + 1);
    setStage("quiz");
    scrollToSectionSoon(() => lessonRef.current);
  };

  const finish = (r: QuizResult) => {
    setResult(r);
    setStage("result");
    if (unit && part) onLessonComplete(unit, part, Math.round((r.correct / Math.max(1, r.total)) * 100));
    scrollToSectionSoon(() => lessonRef.current);
  };

  const unitDone = (u: LessonUnit) => CORE_PARTS.filter((p) => (lessonScores[`${u.id}:${p.id}`] ?? 0) >= LESSON_PASS).length;

  const handleAnswer = (q: Question, ok: boolean) => {
    if (!unit || !part) return;
    if (!ok) onMistake(q, unit.id, part);
    else if (mistakeIds.has(mistakeId(q))) onMistakeFixed(mistakeId(q));
  };

  const finishSpeaking = (percent: number, passed: number, total: number) => {
    setResult({ correct: passed, total, totalMs: 0, answers: [] });
    setStage("result");
    if (unit) onLessonComplete(unit, "speaking", percent);
    scrollToSectionSoon(() => lessonRef.current);
  };

  const startReview = () => {
    if (mistakes.length === 0) return;
    const { questions: qs } = buildReviewQuiz(mistakes);
    reviewFixedRef.current = 0;
    setReview((r) => ({ questions: qs, stage: "quiz", fixed: 0, key: (r?.key ?? 0) + 1 }));
    scrollToSectionSoon(() => reviewRef.current);
  };

  const reviewAnswer = (q: Question, ok: boolean) => {
    const id = mistakeId(q);
    if (ok) {
      reviewFixedRef.current += 1;
      onMistakeFixed(id);
    } else {
      const entry = mistakes.find((m) => m.id === id);
      onMistake(q, entry?.unitId ?? "", entry?.part ?? q.tag);
    }
  };

  const finishReview = (r: QuizResult) => {
    const fixed = reviewFixedRef.current;
    setReview((prev) => (prev ? { ...prev, stage: "result", fixed } : prev));
    onReviewFinished(fixed, r.total);
    scrollToSectionSoon(() => reviewRef.current);
  };

  const tagCounts = mistakes.reduce<Record<string, number>>((acc, m) => {
    const label = TAG_LABEL[m.q.tag] ?? m.q.tag;
    acc[label] = (acc[label] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Chọn lớp + danh sách Unit */}
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">📚 Bài Học Theo SGK</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Mỗi Unit có 6 phần chính: Từ vựng, Mẫu câu, Phát âm, Nghe, Đọc hiểu và Kiểm tra, cùng phần Luyện nói thêm. Làm đúng từ {LESSON_PASS}% để nhận XP và sao!
            </p>
          </div>
          <div className="flex gap-2">
            {LESSON_GRADES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGrade(g);
                  setUnitId(null);
                  setPart(null);
                }}
                className={
                  grade === g
                    ? "clay-btn-gold px-4 py-2 text-xs"
                    : "clay-btn-ghost px-4 py-2 text-xs text-slate-700 dark:text-slate-200"
                }
              >
                Lớp {g}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {units.map((u) => {
            const done = unitDone(u);
            const selected = u.id === unitId;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => openUnit(u.id)}
                className={`clay-card cursor-pointer p-3.5 text-left ${selected ? "border-amber-400 ring-4 ring-amber-400/70" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">Unit {u.unitNo}</span>
                  <span className="text-lg">{u.deck.words[0]?.emoji ?? "📘"}</span>
                </div>
                <p className="mt-1 font-extrabold leading-tight text-slate-900 dark:text-white">{u.deck.nameEn}</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{u.lesson.grammar.title}</p>
                <div className="mt-2 flex items-center gap-1">
                  {PARTS.map((p) => {
                    const pct = lessonScores[`${u.id}:${p.id}`];
                    const ok = (pct ?? 0) >= LESSON_PASS;
                    return (
                      <span
                        key={p.id}
                        title={`${p.label}${pct !== undefined ? `: ${pct}%` : ""}`}
                        className={`grid h-6 w-6 place-items-center rounded-full text-xs ${
                          ok ? "bg-emerald-400/90" : "bg-slate-200 opacity-60 dark:bg-slate-700"
                        }`}
                      >
                        {p.emoji}
                      </span>
                    );
                  })}
                  <span className="ml-auto text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    {done === CORE_PARTS.length ? "Hoàn thành!" : `${done}/${CORE_PARTS.length}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sổ lỗi sai */}
      {mistakes.length > 0 || review ? (
        <div ref={reviewRef} className="clay-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="inline-flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
                <NotebookPen className="h-6 w-6 text-rose-500" /> Sổ lỗi sai
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {mistakes.length > 0
                  ? `Còn ${mistakes.length} câu em từng làm sai. Ôn lại, làm đúng là câu đó biến mất khỏi sổ!`
                  : "Sổ trống trơn — em đã sửa hết lỗi sai rồi! 🎉"}
              </p>
              {mistakes.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(tagCounts).map(([label, n]) => (
                    <span key={label} className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-900 dark:bg-rose-900/40 dark:text-rose-100">
                      {label}: {n}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            {mistakes.length > 0 && review?.stage !== "quiz" ? (
              <button type="button" onClick={startReview} className="clay-btn-primary px-5 py-2.5 text-sm">
                Ôn {Math.min(10, mistakes.length)} câu ✏️
              </button>
            ) : null}
          </div>
          {review?.stage === "quiz" ? (
            <div className="mt-4">
              <QuizRunner
                key={`review-${review.key}`}
                questions={review.questions}
                soundEnabled={soundEnabled}
                autoSpeak
                onAnswer={reviewAnswer}
                onFinish={finishReview}
              />
            </div>
          ) : null}
          {review?.stage === "result" ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-900/30">
              <p className="font-extrabold text-emerald-900 dark:text-emerald-100">
                {review.fixed > 0
                  ? `🎉 Em đã sửa được ${review.fixed}/${review.questions.length} lỗi!`
                  : "💪 Chưa sửa được câu nào, ôn lại phần học rồi thử nữa nhé!"}
              </p>
              <button type="button" onClick={() => setReview(null)} className="clay-btn-ghost px-4 py-2 text-xs text-slate-700 dark:text-slate-200">
                Đóng
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Unit đang chọn */}
      {unit ? (
        <div ref={unitRef} className="clay-card p-5 sm:p-6">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
            Lớp {unit.grade} · Unit {unit.unitNo}
          </p>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {unit.deck.nameEn} <span className="text-base font-bold text-slate-500">— {unit.deck.nameVi.split(": ").pop()}</span>
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {PARTS.map((p) => {
              const pct = lessonScores[`${unit.id}:${p.id}`];
              const active = part === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openPart(p.id)}
                  className={`rounded-3xl border-2 p-4 text-left transition ${
                    active
                      ? "border-sky-500 bg-sky-50 dark:bg-sky-900/30"
                      : "border-slate-200 bg-white/60 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{p.emoji}</span>
                    <span className="text-sm">{stars(pct)}</span>
                  </div>
                  <p className="mt-1 font-extrabold text-slate-900 dark:text-white">
                    {p.label}
                    {p.bonus ? (
                      <span className="ml-1 rounded-full bg-violet-100 px-1.5 py-0.5 align-middle text-[10px] font-extrabold text-violet-900">
                        Thêm
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {p.id === "sound" ? kindLabel : p.desc}
                  </p>
                  {pct !== undefined ? (
                    <p className="mt-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">Cao nhất: {pct}%</p>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-center text-sm font-semibold text-slate-500">👆 Chọn một Unit để bắt đầu học nhé!</p>
      )}

      {/* Nội dung phần học */}
      {unit && part ? (
        <div ref={lessonRef} className="clay-card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {PARTS.find((p) => p.id === part)?.emoji} {PARTS.find((p) => p.id === part)?.label} · Unit {unit.unitNo}
            </h3>
            {stage !== "learn" && part !== "test" ? (
              <button
                type="button"
                onClick={() => setStage("learn")}
                className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" /> Xem lại bài
              </button>
            ) : null}
          </div>

          {stage === "learn" && part === "vocab" ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {unit.deck.words.map((w) => (
                  <div
                    key={w.word}
                    className="flex items-start gap-3 rounded-2xl border-2 border-slate-200 bg-white/70 p-3 dark:border-slate-700 dark:bg-slate-900/40"
                  >
                    <span className="text-3xl">{w.emoji ?? "📘"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold text-slate-900 dark:text-white">
                        {w.word} <span className="text-sm font-semibold text-slate-500">{w.ipaUk}</span>
                      </p>
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{w.meaningVi}</p>
                      {w.examples[0] ? (
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          <em>{w.examples[0].en}</em> — {w.examples[0].vi}
                        </p>
                      ) : null}
                    </div>
                    <SpeakBtn text={w.word} small />
                  </div>
                ))}
              </div>
              <button type="button" onClick={startQuiz} className="clay-btn-primary w-full py-3 text-base">
                Em thuộc rồi — Luyện tập ngay! ✏️
              </button>
            </div>
          ) : null}

          {stage === "learn" && part === "grammar" ? (
            <div className="space-y-4">
              <p className="font-extrabold text-slate-800 dark:text-slate-100">🎯 {unit.lesson.grammar.title}</p>
              <div className="space-y-2">
                {unit.lesson.grammar.patterns.map(([formula, note]) => (
                  <div key={formula} className="rounded-2xl bg-amber-50 p-3 dark:bg-amber-900/20">
                    <p className="font-extrabold text-amber-900 dark:text-amber-200">{formula}</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{note}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm font-extrabold text-slate-700 dark:text-slate-200">Hội thoại mẫu (bấm loa để nghe):</p>
              <div className="space-y-2">
                {unit.lesson.grammar.dialogues.map(([qEn, aEn, qVi, aVi]) => (
                  <div key={qEn + aEn} className="rounded-2xl border-2 border-slate-200 p-3 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-extrabold text-sky-900">A</span>
                      <p className="flex-1 font-bold text-slate-900 dark:text-white">
                        {qEn} <span className="text-xs font-semibold text-slate-500">({qVi})</span>
                      </p>
                      <SpeakBtn text={qEn} small />
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-extrabold text-rose-900">B</span>
                      <p className="flex-1 font-bold text-slate-900 dark:text-white">
                        {aEn} <span className="text-xs font-semibold text-slate-500">({aVi})</span>
                      </p>
                      <SpeakBtn text={aEn} small />
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={startQuiz} className="clay-btn-primary w-full py-3 text-base">
                Luyện tập mẫu câu ✏️
              </button>
            </div>
          ) : null}

          {stage === "learn" && part === "sound" ? (
            <div className="space-y-4">
              <p className="font-extrabold text-slate-800 dark:text-slate-100">🎯 {unit.lesson.sound.title}</p>
              <p className="rounded-2xl bg-violet-50 p-3 text-sm text-violet-950 dark:bg-violet-900/30 dark:text-violet-100">
                💡 {unit.lesson.sound.tip}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {unit.lesson.sound.groups.map(([label, items]) => (
                  <div key={label} className="rounded-2xl border-2 border-slate-200 p-3 dark:border-slate-700">
                    <p className="mb-2 font-extrabold text-slate-900 dark:text-white">{label}</p>
                    <div className="flex flex-wrap gap-2">
                      {items.map((it) => (
                        <button
                          key={it}
                          type="button"
                          onClick={() => speakEnglishText(it, "en-US", 0.8)}
                          className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-sm font-bold text-slate-800 dark:text-slate-100"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-sky-600" /> {it}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={startQuiz} className="clay-btn-primary w-full py-3 text-base">
                Thử phân biệt âm ✏️
              </button>
            </div>
          ) : null}

          {stage === "learn" && part === "listening" ? (
            <div className="space-y-4 text-center">
              <div className="text-6xl">🎧</div>
              <p className="font-extrabold text-slate-800 dark:text-slate-100">
                Em nghe kỹ rồi chọn đáp án nhé! Bấm nút <span className="text-amber-600">Nghe lại</span> bao nhiêu lần cũng được.
              </p>
              <ul className="mx-auto max-w-md space-y-1 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">
                <li>🔹 Nghe một từ → chọn từ em nghe được</li>
                <li>🔹 Nghe một câu → chọn từ còn thiếu</li>
                <li>🔹 Nghe câu hỏi (không nhìn chữ) → chọn câu đáp đúng</li>
              </ul>
              <p className="text-xs font-semibold text-slate-500">Mẹo: đeo tai nghe hoặc bật loa to vừa đủ nghe.</p>
              <button type="button" onClick={startQuiz} className="clay-btn-primary w-full py-3 text-base">
                Bắt đầu nghe 🎧
              </button>
            </div>
          ) : null}

          {stage === "learn" && part === "reading" && unit.reading ? (
            <div className="space-y-4">
              <PassageCard passage={unit.reading} showVi={showVi} onToggleVi={() => setShowVi((v) => !v)} />
              <button type="button" onClick={startQuiz} className="clay-btn-primary w-full py-3 text-base">
                Em đọc xong rồi — Trả lời câu hỏi ✏️
              </button>
            </div>
          ) : null}

          {stage === "learn" && part === "speaking" ? (
            <div className="space-y-4">
              <p className="rounded-2xl bg-violet-50 p-3 text-sm font-semibold text-violet-950 dark:bg-violet-900/30 dark:text-violet-100">
                🎙️ Bấm <strong>Nghe mẫu</strong>, rồi bấm <strong>Bấm rồi nói</strong> và đọc to câu tiếng Anh. Nói giống từ {SPEAK_PASS}% là đạt. Mỗi câu được thử 3 lần.
              </p>
              <SpeakingPractice key={runKey} unit={unit} soundEnabled={soundEnabled} onFinish={finishSpeaking} />
            </div>
          ) : null}

          {stage === "quiz" && part === "reading" && unit.reading ? (
            <details className="mb-4 rounded-2xl border-2 border-amber-200 bg-amber-50/60 p-3 dark:border-amber-800 dark:bg-amber-900/20" open>
              <summary className="cursor-pointer text-sm font-extrabold text-amber-900 dark:text-amber-200">
                📜 Bài đọc: {unit.reading.title} (bấm để ẩn/hiện)
              </summary>
              <div className="mt-2 space-y-1 text-sm text-slate-800 dark:text-slate-100">
                {unit.reading.lines.map(([en]) => (
                  <p key={en}>{en}</p>
                ))}
              </div>
            </details>
          ) : null}

          {stage === "quiz" ? (
            <QuizRunner key={runKey} questions={questions} soundEnabled={soundEnabled} autoSpeak onAnswer={handleAnswer} onFinish={finish} />
          ) : null}

          {stage === "result" && result ? (
            <ResultCard
              result={result}
              part={part}
              onRetry={startQuiz}
              onNext={() => {
                const idx = PARTS.findIndex((p) => p.id === part);
                const next = PARTS[idx + 1];
                if (next) openPart(next.id);
                else {
                  const nextUnit = units.find((u) => u.unitNo === unit.unitNo + 1);
                  if (nextUnit) openUnit(nextUnit.id);
                }
              }}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const PassageCard: React.FC<{
  passage: NonNullable<LessonUnit["reading"]>;
  showVi: boolean;
  onToggleVi: () => void;
}> = ({ passage, showVi, onToggleVi }) => (
  <div className="rounded-3xl border-2 border-amber-200 bg-amber-50/60 p-4 dark:border-amber-800 dark:bg-amber-900/20">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h4 className="text-lg font-extrabold text-amber-950 dark:text-amber-100">📜 {passage.title}</h4>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => speakEnglishText(passage.lines.map(([en]) => en).join(" "), "en-US", 0.85)}
          className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-sky-700 dark:text-sky-300"
        >
          <Volume2 className="h-4 w-4" /> Nghe cả bài
        </button>
        <button
          type="button"
          onClick={onToggleVi}
          className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
        >
          {showVi ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {showVi ? "Ẩn nghĩa" : "Xem nghĩa"}
        </button>
      </div>
    </div>
    <div className="space-y-2">
      {passage.lines.map(([en, vi]) => (
        <div key={en} className="flex items-start gap-2">
          <SpeakBtn text={en} small />
          <div>
            <p className="font-bold leading-relaxed text-slate-900 dark:text-white">{en}</p>
            {showVi ? <p className="text-sm text-slate-600 dark:text-slate-300">{vi}</p> : null}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ResultCard: React.FC<{ result: QuizResult; part: LessonPart; onRetry: () => void; onNext: () => void }> = ({
  result,
  part,
  onRetry,
  onNext,
}) => {
  const pct = Math.round((result.correct / Math.max(1, result.total)) * 100);
  const passed = pct >= LESSON_PASS;
  return (
    <div className="space-y-4 text-center">
      <div className="text-6xl">{pct >= 90 ? "🏆" : passed ? "🎉" : "💪"}</div>
      <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
        {part === "speaking" ? "Nói đạt" : "Đúng"} {result.correct}/{result.total} câu ({pct}%)
      </p>
      <p className="text-3xl">{stars(pct) || "☆"}</p>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        {passed
          ? `Giỏi lắm! Em nhận được XP cho phần này (tối đa ${LESSON_XP[part]} XP lần đầu, mỗi ngày tính 1 lần).`
          : `Cần đúng từ ${LESSON_PASS}% để nhận XP. Xem lại bài rồi thử lần nữa nhé!`}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onRetry} className="clay-btn-ghost px-5 py-2.5 text-sm text-slate-700 dark:text-slate-200">
          Làm lại
        </button>
        <button type="button" onClick={onNext} className="clay-btn-primary px-5 py-2.5 text-sm">
          {part === "test" ? "Sang Unit tiếp theo →" : "Phần tiếp theo →"}
        </button>
      </div>
    </div>
  );
};

export default LessonsPanel;
