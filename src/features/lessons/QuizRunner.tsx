"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw, Timer, Volume2, X } from "lucide-react";
import type { Question } from "./exercises";
import { playComboSound, playUiTone, speakEnglishText } from "@/lib/sound";

export interface QuizAnswerLog {
  correct: boolean;
  ms: number;
}

export interface QuizResult {
  correct: number;
  total: number;
  totalMs: number;
  answers: QuizAnswerLog[];
}

interface QuizRunnerProps {
  questions: Question[];
  soundEnabled: boolean;
  /** Chế độ thi đấu: có đồng hồ, chuyển câu nhanh, không giải thích dài */
  timed?: boolean;
  /** Tự đọc câu/từ khi hiện câu hỏi (nếu bật âm thanh) */
  autoSpeak?: boolean;
  onFinish: (result: QuizResult) => void;
  /** Điểm hiển thị trong lúc thi đấu */
  scoreOf?: (answers: QuizAnswerLog[]) => number;
  /** Gọi sau mỗi câu trả lời (để ghi Sổ lỗi sai) */
  onAnswer?: (question: Question, correct: boolean) => void;
}

/** Số câu đúng liên tiếp tính từ câu gần nhất */
function countStreak(list: QuizAnswerLog[]): number {
  let n = 0;
  for (let i = list.length - 1; i >= 0 && list[i].correct; i--) n++;
  return n;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  questions,
  soundEnabled,
  timed = false,
  autoSpeak = false,
  onFinish,
  scoreOf,
  onAnswer,
}) => {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswerLog[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const startRef = useRef(Date.now());
  const doneRef = useRef(false);

  const q = questions[index];
  const revealed = picked !== null;

  useEffect(() => {
    startRef.current = Date.now();
    setPicked(null);
    setBuilt([]);
    // Câu nghe luôn tự đọc (kể cả khi tắt hiệu ứng âm thanh)
    const isListen = q?.kind === "choice" && q.listen;
    if (q?.speak && (isListen || (autoSpeak && soundEnabled))) {
      const text = q.speak;
      window.setTimeout(() => speakEnglishText(text, "en-US", isListen ? 0.85 : 0.92), 250);
    }
  }, [index, q, autoSpeak, soundEnabled]);

  useEffect(() => {
    if (!timed || revealed) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [timed, revealed, index]);

  const pieces = useMemo(() => {
    if (!q) return [];
    if (q.kind === "order") return q.tokens;
    if (q.kind === "spell") return q.letters;
    return [];
  }, [q]);

  if (!q) return null;

  const submit = (value: string) => {
    if (revealed) return;
    const ms = Date.now() - startRef.current;
    let ok: boolean;
    if (q.kind === "choice") ok = value === q.answer;
    else ok = norm(value) === norm(q.answer);
    setPicked(value);
    const next = [...answers, { correct: ok, ms }];
    setAnswers(next);
    onAnswer?.(q, ok);
    const streak = ok ? countStreak(next) : 0;
    // Chuỗi 3, 5, 7... câu đúng liên tiếp: nhạc combo vui hơn
    if (ok && streak >= 3 && streak % 2 === 1) playComboSound(streak, soundEnabled);
    else playUiTone(ok ? "correct" : "wrong", soundEnabled);
    if (!ok && soundEnabled && q.speak && !timed) speakEnglishText(q.speak);
    if (timed) {
      window.setTimeout(() => goNext(next), ok ? 700 : 1400);
    }
  };

  const goNext = (list = answers) => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
    } else if (!doneRef.current) {
      doneRef.current = true;
      onFinish({
        correct: list.filter((a) => a.correct).length,
        total: questions.length,
        totalMs: list.reduce((s, a) => s + a.ms, 0),
        answers: list,
      });
    }
  };

  const lastCorrect = answers[answers.length - 1]?.correct ?? false;
  const streakNow = countStreak(answers);
  const builtText =
    q.kind === "order" ? built.map((i) => pieces[i]).join(" ") : built.map((i) => pieces[i]).join("");
  const target = q.kind === "spell" ? q.answer.replace(/[ -]/g, "") : "";
  const elapsed = Math.max(0, Math.round((now - startRef.current) / 1000));

  return (
    <div className="space-y-4">
      {/* Thanh tiến độ */}
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-500 transition-all"
            style={{ width: `${(index / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
          {index + 1}/{questions.length}
        </span>
        {streakNow >= 3 ? (
          <span
            key={streakNow}
            className="animate-chest-pop inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-800 dark:bg-orange-900/50 dark:text-orange-200"
            title="Số câu đúng liên tiếp"
          >
            🔥 {streakNow} liên tiếp
          </span>
        ) : null}
        {timed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
            <Timer className="h-3.5 w-3.5" /> {revealed ? "–" : `${elapsed}s`}
          </span>
        ) : null}
        {scoreOf ? (
          <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-extrabold text-violet-900 dark:bg-violet-900/50 dark:text-violet-200">
            {scoreOf(answers)} điểm
          </span>
        ) : null}
      </div>

      {/* Câu hỏi */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white/70 p-5 text-center dark:border-slate-700 dark:bg-slate-900/40">
        {q.kind !== "order" && q.emoji ? <div className="text-5xl">{q.emoji}</div> : null}
        {q.kind === "choice" && q.listen && !revealed ? (
          <button
            type="button"
            onClick={() => speakEnglishText(q.speak as string, "en-US", 0.8)}
            className="clay-btn-gold mx-auto inline-flex items-center gap-2 px-6 py-3 text-lg"
          >
            <Volume2 className="h-6 w-6" /> Nghe lại
          </button>
        ) : (
        <div className="mt-1 flex items-center justify-center gap-2">
          <p className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
            {q.prompt}
          </p>
          {q.speak ? (
            <button
              type="button"
              onClick={() => speakEnglishText(q.speak as string)}
              className="clay-btn-ghost p-2 text-sky-600"
              aria-label="Nghe đọc"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        )}
        {q.hint ? <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">{q.hint}</p> : null}
      </div>

      {/* Trắc nghiệm */}
      {q.kind === "choice" ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {q.options.map((opt) => {
            const isAnswer = opt === q.answer;
            const isPicked = opt === picked;
            let cls = "clay-btn-ghost text-slate-800 dark:text-slate-100";
            if (revealed && isAnswer) cls = "border-2 border-emerald-500 bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100";
            else if (revealed && isPicked) cls = "border-2 border-rose-500 bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-100";
            return (
              <button
                key={opt}
                type="button"
                disabled={revealed}
                onClick={() => submit(opt)}
                className={`${cls} rounded-2xl px-4 py-3 text-left text-base font-bold transition`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ) : (
        /* Xếp từ / ghép chữ */
        <div className="space-y-3">
          <div
            className={`min-h-[56px] rounded-2xl border-2 border-dashed p-3 text-center text-lg font-extrabold tracking-wide ${
              revealed
                ? lastCorrect
                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-100"
                  : "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-900/30 dark:text-rose-100"
                : "border-slate-300 text-slate-900 dark:border-slate-600 dark:text-white"
            }`}
          >
            {builtText || <span className="text-sm font-semibold text-slate-400">Bấm các ô bên dưới theo đúng thứ tự</span>}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {pieces.map((p, i) =>
              built.includes(i) ? (
                <span key={i} className="rounded-xl border-2 border-transparent px-3 py-2 text-base font-bold opacity-0">
                  {p}
                </span>
              ) : (
                <button
                  key={i}
                  type="button"
                  disabled={revealed}
                  onClick={() => {
                    const next = [...built, i];
                    setBuilt(next);
                    playUiTone("flip", soundEnabled);
                    if (next.length === pieces.length) {
                      const text =
                        q.kind === "order"
                          ? next.map((k) => pieces[k]).join(" ")
                          : next.map((k) => pieces[k]).join("");
                      submit(q.kind === "spell" ? (norm(text) === norm(target) ? q.answer : text) : text);
                    }
                  }}
                  className="clay-btn-ghost rounded-xl px-3 py-2 text-base font-bold text-slate-800 dark:text-slate-100"
                >
                  {p}
                </button>
              )
            )}
          </div>
          {!revealed && built.length > 0 ? (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setBuilt([])}
                className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Làm lại
              </button>
            </div>
          ) : null}
        </div>
      )}

      {/* Nhận xét + nút tiếp */}
      {revealed && !timed ? (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 ${
            lastCorrect
              ? "bg-emerald-100 text-emerald-950 dark:bg-emerald-900/40 dark:text-emerald-100"
              : "bg-rose-100 text-rose-950 dark:bg-rose-900/40 dark:text-rose-100"
          }`}
        >
          <div className="flex items-start gap-2 text-sm font-bold">
            {lastCorrect ? <Check className="mt-0.5 h-5 w-5 shrink-0" /> : <X className="mt-0.5 h-5 w-5 shrink-0" />}
            <span>
              {lastCorrect ? "Chính xác! " : "Chưa đúng rồi. Đáp án: "}
              {!lastCorrect ? <strong>{q.answer}</strong> : null}
              {q.kind === "choice" && q.explainVi ? (
                <span className="block font-semibold opacity-80">{q.explainVi}</span>
              ) : null}
            </span>
          </div>
          <button type="button" onClick={() => goNext()} className="clay-btn-primary px-5 py-2 text-sm">
            {index + 1 < questions.length ? "Câu tiếp →" : "Xem kết quả"}
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default QuizRunner;
