"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";
import type { LessonUnit } from "@/data/lessons";
import { playUiTone, speakEnglishText } from "@/lib/sound";
import { computeSimilarityScore, isSpeechRecognitionSupported, listenOnce } from "@/lib/speech";

/** Điểm giống tối thiểu để tính là nói đạt một câu */
export const SPEAK_PASS = 70;
const MAX_LINES = 6;
const MAX_TRIES = 3;

interface Line {
  en: string;
  vi: string;
  role: "A" | "B";
}

export function speakingLines(unit: LessonUnit): Line[] {
  const lines: Line[] = [];
  for (const [qEn, aEn, qVi, aVi] of unit.lesson.grammar.dialogues) {
    lines.push({ en: qEn, vi: qVi, role: "A" });
    lines.push({ en: aEn, vi: aVi, role: "B" });
  }
  return lines.slice(0, MAX_LINES);
}

interface SpeakingPracticeProps {
  unit: LessonUnit;
  soundEnabled: boolean;
  onFinish: (percent: number, passed: number, total: number) => void;
}

export const SpeakingPractice: React.FC<SpeakingPracticeProps> = ({ unit, soundEnabled, onFinish }) => {
  const lines = useMemo(() => speakingLines(unit), [unit]);
  const [index, setIndex] = useState(0);
  const [best, setBest] = useState<number[]>(() => lines.map(() => 0));
  const [tries, setTries] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setSupported(isSpeechRecognitionSupported());
    return () => stopRef.current?.();
  }, []);

  const line = lines[index];
  const lineBest = best[index] ?? 0;
  const lineDone = lineBest >= SPEAK_PASS || tries >= MAX_TRIES;

  if (!supported) {
    return (
      <div className="space-y-3 rounded-2xl bg-amber-50 p-4 text-sm font-semibold text-amber-950 dark:bg-amber-900/30 dark:text-amber-100">
        <p>🎙️ Trình duyệt này chưa nghe được giọng nói. Em hãy mở eDict bằng <strong>Chrome</strong> hoặc <strong>Edge</strong> trên máy tính / điện thoại Android để luyện nói nhé!</p>
        <p>Trong lúc chờ, em vẫn có thể bấm loa để nghe và nói theo các câu ở phần Mẫu câu.</p>
      </div>
    );
  }
  if (!line) return null;

  const record = () => {
    if (listening) {
      stopRef.current?.();
      return;
    }
    setError(null);
    setHeard(null);
    setScore(null);
    setListening(true);
    stopRef.current = listenOnce({
      onResult: (text) => {
        const s = computeSimilarityScore(line.en, text);
        setHeard(text);
        setScore(s);
        setTries((t) => t + 1);
        setBest((prev) => prev.map((v, i) => (i === index ? Math.max(v, s) : v)));
        playUiTone(s >= SPEAK_PASS ? "correct" : "flip", soundEnabled);
      },
      onError: () => setError("Cô chưa nghe rõ, hoặc em chưa cho phép dùng micro. Em bấm thử lại nhé!"),
      onEnd: () => setListening(false),
    });
    if (!stopRef.current) {
      setListening(false);
      setSupported(false);
    }
  };

  const next = () => {
    if (index + 1 < lines.length) {
      setIndex((i) => i + 1);
      setTries(0);
      setHeard(null);
      setScore(null);
      setError(null);
    } else {
      const passed = best.filter((b) => b >= SPEAK_PASS).length;
      onFinish(Math.round((passed / lines.length) * 100), passed, lines.length);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-500 transition-all"
            style={{ width: `${(index / lines.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
          {index + 1}/{lines.length}
        </span>
      </div>

      <div className="rounded-3xl border-2 border-slate-200 bg-white/70 p-5 text-center dark:border-slate-700 dark:bg-slate-900/40">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
            line.role === "A" ? "bg-sky-100 text-sky-900" : "bg-rose-100 text-rose-900"
          }`}
        >
          {line.role === "A" ? "Hỏi" : "Đáp"}
        </span>
        <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{line.en}</p>
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{line.vi}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => speakEnglishText(line.en, "en-US", 0.85)}
            className="clay-btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-sm text-sky-700 dark:text-sky-300"
          >
            <Volume2 className="h-5 w-5" /> Nghe mẫu
          </button>
          <button
            type="button"
            onClick={record}
            disabled={lineDone && !listening}
            className={`${listening ? "clay-btn-gold animate-pulse" : "clay-btn-primary"} inline-flex items-center gap-2 px-5 py-2.5 text-sm disabled:opacity-50`}
          >
            {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            {listening ? "Đang nghe… (bấm để dừng)" : "Bấm rồi nói"}
          </button>
        </div>
        <p className="mt-2 text-xs font-semibold text-slate-500">
          Lượt thử: {tries}/{MAX_TRIES} · Cần giống từ {SPEAK_PASS}% trở lên
        </p>
      </div>

      {error ? (
        <p className="rounded-2xl bg-amber-100 p-3 text-sm font-bold text-amber-950 dark:bg-amber-900/40 dark:text-amber-100">{error}</p>
      ) : null}

      {score !== null ? (
        <div
          className={`rounded-2xl p-3.5 text-sm font-bold ${
            score >= SPEAK_PASS
              ? "bg-emerald-100 text-emerald-950 dark:bg-emerald-900/40 dark:text-emerald-100"
              : "bg-rose-100 text-rose-950 dark:bg-rose-900/40 dark:text-rose-100"
          }`}
        >
          <p>
            {score >= 90 ? "🌟 Tuyệt vời!" : score >= SPEAK_PASS ? "👍 Tốt lắm!" : "💪 Gần được rồi, thử lại nhé!"} Giống {score}%
          </p>
          <p className="font-semibold opacity-80">Cô nghe được: “{heard || "…"}”</p>
        </div>
      ) : null}

      {lineDone ? (
        <button type="button" onClick={next} className="clay-btn-primary w-full py-3 text-base">
          {index + 1 < lines.length ? "Câu tiếp →" : "Xem kết quả"}
        </button>
      ) : tries > 0 ? (
        <button type="button" onClick={next} className="clay-btn-ghost w-full py-2.5 text-sm text-slate-600 dark:text-slate-300">
          Bỏ qua câu này
        </button>
      ) : null}
    </div>
  );
};

export default SpeakingPractice;
