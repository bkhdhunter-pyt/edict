"use client";

import React, { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { THEME_INFO, shuffleOptions, type ExploreCard, type ExploreQuestion } from "@/data/explore";
import { playMilestoneFanfare, playUiTone } from "@/lib/sound";
import confetti from "@/lib/effects";

/**
 * Chủ nhật: cả nhà cùng chơi 10 câu trên một máy, lần lượt từng người.
 * Đúng ngay lần đầu +2 điểm, đúng ở lần thứ hai +1 điểm. Cả nhà cộng điểm chung —
 * không xếp hạng ai thua ai.
 */

export interface QuizItem {
  card: ExploreCard;
  q: ExploreQuestion;
  seed: string;
}

const MAX_PLAYERS = 4;
const AVATARS = ["🦊", "🐻", "🐰", "🐼"];

export const FamilyQuiz: React.FC<{
  items: QuizItem[];
  soundEnabled: boolean;
  onFinish: () => void;
}> = ({ items, soundEnabled, onFinish }) => {
  const [players, setPlayers] = useState<string[]>(["Con", "Bố", "Mẹ"]);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [wrong, setWrong] = useState<string[]>([]);
  const [result, setResult] = useState<null | "right" | "reveal">(null);
  const [showCard, setShowCard] = useState(false);

  const item = items[index];
  const options = useMemo(() => (item ? shuffleOptions(`${item.seed}:family`, item.q.options) : []), [item]);
  const turn = players.length ? index % players.length : 0;
  const finished = started && index >= items.length;
  const total = scores.reduce((s, v) => s + v, 0);
  const maxTotal = items.length * 2;

  const start = () => {
    const clean = players.map((p, i) => p.trim().slice(0, 12) || `Người ${i + 1}`);
    setPlayers(clean);
    setScores(clean.map(() => 0));
    setIndex(0);
    setWrong([]);
    setResult(null);
    setStarted(true);
  };

  const answer = (o: string) => {
    if (result) return;
    if (o === item.q.options[0]) {
      playUiTone("correct", soundEnabled);
      const pts = wrong.length === 0 ? 2 : 1;
      setScores((s) => s.map((v, i) => (i === turn ? v + pts : v)));
      setResult("right");
    } else {
      playUiTone("wrong", soundEnabled);
      const next = [...wrong, o];
      setWrong(next);
      if (next.length >= 2) setResult("reveal");
    }
  };

  const nextQuestion = () => {
    const n = index + 1;
    setIndex(n);
    setWrong([]);
    setResult(null);
    setShowCard(false);
    if (n >= items.length) {
      playMilestoneFanfare(soundEnabled);
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 } });
      onFinish();
    }
  };

  if (!started) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Cả nhà ngồi cùng một máy, lần lượt trả lời 10 câu. Đúng ngay lần đầu được 2 điểm, đúng ở lần thứ hai được 1 điểm.
          Điểm của mọi người cộng lại thành điểm của cả nhà!
        </p>
        <ul className="space-y-2">
          {players.map((p, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden="true">{AVATARS[i]}</span>
              <input
                value={p}
                maxLength={12}
                aria-label={`Tên người chơi ${i + 1}`}
                onChange={(e) => setPlayers((list) => list.map((x, j) => (j === i ? e.target.value : x)))}
                className="w-40 rounded-xl border-2 border-slate-200 px-3 py-1.5 text-sm font-bold text-slate-900 outline-none focus:border-sky-400"
              />
              {players.length > 2 ? (
                <button
                  type="button"
                  aria-label={`Bớt người chơi ${p}`}
                  onClick={() => setPlayers((list) => list.filter((_, j) => j !== i))}
                  className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
                >
                  <Minus className="h-4 w-4" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {players.length < MAX_PLAYERS ? (
            <button
              type="button"
              onClick={() => setPlayers((list) => [...list, ""])}
              className="clay-btn-ghost inline-flex items-center gap-1 px-3 py-2 text-sm"
            >
              <Plus className="h-4 w-4" /> Thêm người chơi
            </button>
          ) : null}
          <button type="button" onClick={start} className="clay-btn-primary px-5 py-2 text-sm">
            Bắt đầu chơi! 🎲
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    const pct = total / maxTotal;
    const title = pct >= 0.8 ? "Cả nhà siêu giỏi! 🏆" : pct >= 0.5 ? "Cả nhà giỏi quá! 🌟" : "Cả nhà đã cố gắng hết mình! 💪";
    return (
      <div className="space-y-3 text-center">
        <p className="text-4xl" aria-hidden="true">🎉</p>
        <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">{title}</h4>
        <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
          Điểm cả nhà: {total}/{maxTotal}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {players.map((p, i) => (
            <span key={i} className="rounded-2xl bg-amber-50 px-3 py-2 text-sm font-extrabold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              {AVATARS[i]} {p}: {scores[i]} điểm
            </span>
          ))}
        </div>
        <button type="button" onClick={() => setStarted(false)} className="clay-btn-ghost px-4 py-2 text-sm">
          Chơi lại
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {players.map((p, i) => (
          <span
            key={i}
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              i === turn ? "bg-sky-500 text-white shadow" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {AVATARS[i]} {p}: {scores[i]}
          </span>
        ))}
        <span className="ml-auto text-xs font-bold text-slate-500">
          Câu {index + 1}/{items.length}
        </span>
      </div>

      <div className="rounded-2xl bg-violet-50 p-4 dark:bg-violet-950/30">
        <p className="text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          Lượt của {AVATARS[turn]} {players[turn]} · {THEME_INFO[item.card.theme].emoji} {item.card.titleEn}
        </p>
        <p className="mt-1 text-base font-extrabold text-violet-950 dark:text-violet-100">{item.q.q}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {options.map((o) => {
            const isRight = o === item.q.options[0];
            const crossed = wrong.includes(o);
            const reveal = result !== null && isRight;
            return (
              <button
                key={o}
                type="button"
                disabled={result !== null || crossed}
                onClick={() => answer(o)}
                className={`rounded-xl border-2 px-3 py-2 text-left text-sm font-bold transition ${
                  reveal
                    ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                    : crossed
                      ? "border-rose-200 bg-rose-50 text-rose-400 line-through"
                      : "border-slate-200 bg-white text-slate-800 hover:border-sky-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
        {result ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className={`text-sm font-extrabold ${result === "right" ? "text-emerald-700" : "text-amber-700"}`}>
              {result === "right"
                ? `${players[turn]} đúng rồi! +${wrong.length === 0 ? 2 : 1} điểm`
                : "Chưa đúng rồi — đáp án là ô màu xanh. Câu sau cố lên nhé!"}
            </p>
            <button type="button" onClick={nextQuestion} className="clay-btn-primary ml-auto px-4 py-2 text-sm">
              {index + 1 >= items.length ? "Xem kết quả" : "Câu tiếp →"}
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setShowCard((v) => !v)} className="mt-3 text-xs font-bold text-violet-700 underline">
            {showCard ? "Ẩn bài đọc" : "Đọc lại bài để tìm đáp án"}
          </button>
        )}
        {showCard && !result ? (
          <div className="mt-2 rounded-xl bg-white/80 p-3 text-sm text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
            {item.card.sentences.map(([en]) => en).join(" ")}
          </div>
        ) : null}
      </div>
    </div>
  );
};
