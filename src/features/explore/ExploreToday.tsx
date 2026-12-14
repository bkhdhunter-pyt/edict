"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Languages, Volume2 } from "lucide-react";
import {
  EXPLORE_XP,
  REVIEW_XP,
  THEME_INFO,
  WEEKDAY_PLAN,
  WEEKDAY_VI,
  shuffleOptions,
  todayPlan,
  type ExploreCard,
  type ExploreQuestion,
} from "@/data/explore";
import { playUiTone, speakEnglishText } from "@/lib/sound";
import { FamilyQuiz } from "./FamilyQuiz";

/** Thẻ đọc chủ đề hôm nay (T2–T6), thử thách việc tốt (T7), ôn tập tuần (CN) */
export const ExploreToday: React.FC<{
  today: string;
  grade?: number;
  doneToday: boolean;
  soundEnabled: boolean;
  onComplete: (xp: number, reason: string) => void;
  onGoDeeds: () => void;
}> = ({ today, grade, doneToday, soundEnabled, onComplete, onGoDeeds }) => {
  const plan = useMemo(() => todayPlan(today, grade), [today, grade]);

  return (
    <div className="space-y-4">
      <WeekStrip weekday={plan.weekday} />
      {plan.kind === "theme" ? (
        <ReadingCard
          key={plan.card.id + today}
          card={plan.card}
          done={doneToday}
          soundEnabled={soundEnabled}
          onComplete={() => onComplete(EXPLORE_XP, `Khám phá: ${plan.card.titleVi}`)}
        />
      ) : plan.kind === "review" ? (
        <WeeklyReview
          key={today}
          cards={plan.cards}
          done={doneToday}
          soundEnabled={soundEnabled}
          onComplete={() => onComplete(REVIEW_XP, "Ôn tập tuần")}
        />
      ) : (
        <div className="clay-card p-5 text-center sm:p-6">
          <p className="text-5xl" aria-hidden="true">💛</p>
          <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">Thứ 7: Thử thách việc tốt!</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
            Hôm nay không có bài đọc. Em hãy làm thật nhiều việc tốt cho gia đình và mọi người xung quanh, rồi báo để bố mẹ
            xác nhận. Mỗi việc tốt là một chiếc lá trên Cây Yêu Thương của cả nhà 🌳
          </p>
          <button type="button" onClick={onGoDeeds} className="clay-btn-gold mt-4 px-5 py-2.5 text-sm">
            Xem việc tốt hôm nay →
          </button>
        </div>
      )}
    </div>
  );
};

const WeekStrip: React.FC<{ weekday: number }> = ({ weekday }) => {
  // Hiện từ Thứ 2 đến Chủ nhật
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {order.map((d) => {
        const p = WEEKDAY_PLAN[d];
        const icon = p.kind === "theme" ? THEME_INFO[p.theme].emoji : p.kind === "deeds" ? "💛" : "🧩";
        const label = p.kind === "theme" ? THEME_INFO[p.theme].shortVi : p.kind === "deeds" ? "Việc tốt" : "Ôn tập";
        const active = d === weekday;
        return (
          <div
            key={d}
            className={`rounded-2xl px-1 py-2 text-center ${active ? "bg-sky-500 text-white shadow" : "bg-white/70 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300"}`}
            aria-current={active ? "date" : undefined}
          >
            <p className="text-[10px] font-extrabold">{WEEKDAY_VI[d]}</p>
            <p className="text-xl" aria-hidden="true">{icon}</p>
            <p className="truncate text-[10px] font-bold">{label}</p>
          </div>
        );
      })}
    </div>
  );
};

const QuestionBlock: React.FC<{
  seed: string;
  question: ExploreQuestion;
  index: number;
  soundEnabled: boolean;
  onCorrect: () => void;
  solved: boolean;
}> = ({ seed, question, index, soundEnabled, onCorrect, solved }) => {
  const options = useMemo(() => shuffleOptions(seed, question.options), [seed, question.options]);
  const [wrong, setWrong] = useState<string[]>([]);
  return (
    <div className="rounded-2xl bg-violet-50 p-3 dark:bg-violet-950/30">
      <p className="text-sm font-extrabold text-violet-900 dark:text-violet-200">
        {index + 1}. {question.q}
      </p>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
        {options.map((o) => {
          const isRight = o === question.options[0];
          const crossed = wrong.includes(o);
          return (
            <button
              key={o}
              type="button"
              disabled={solved || crossed}
              onClick={() => {
                if (isRight) {
                  playUiTone("correct", soundEnabled);
                  onCorrect();
                } else {
                  playUiTone("wrong", soundEnabled);
                  setWrong((w) => [...w, o]);
                }
              }}
              className={`rounded-xl border-2 px-3 py-2 text-left text-sm font-bold transition ${
                solved && isRight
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
    </div>
  );
};

const ReadingCard: React.FC<{
  card: ExploreCard;
  done: boolean;
  soundEnabled: boolean;
  onComplete: () => void;
}> = ({ card, done, soundEnabled, onComplete }) => {
  const [showVi, setShowVi] = useState<Set<number>>(new Set());
  const [allVi, setAllVi] = useState(false);
  const [solved, setSolved] = useState<boolean[]>([done, done]);
  const [finished, setFinished] = useState(done);
  // Nhớ trạng thái lúc mở thẻ để lời chúc không đổi ngay sau khi vừa làm xong
  const [wasDone] = useState(done);
  const theme = THEME_INFO[card.theme];

  const solve = (i: number) => {
    const next = [...solved];
    next[i] = true;
    setSolved(next);
    if (next.every(Boolean) && !finished) {
      setFinished(true);
      if (!done) onComplete();
    }
  };

  return (
    <article className="clay-card overflow-hidden">
      <div className="bg-gradient-to-r from-sky-100 to-violet-100 px-5 py-4 dark:from-sky-950/50 dark:to-violet-950/50">
        <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
          {theme.emoji} {theme.nameVi} · {theme.nameEn}
        </p>
        <h3 className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <span aria-hidden="true">{card.emoji}</span> {card.titleEn}
        </h3>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{card.titleVi}</p>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => speakEnglishText(card.sentences.map((s) => s[0]).join(" "), "en-US", 0.85)}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
          >
            <Volume2 className="h-4 w-4" /> Nghe cả bài
          </button>
          <button
            type="button"
            onClick={() => setAllVi((v) => !v)}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200"
          >
            <Languages className="h-4 w-4" /> {allVi ? "Ẩn tiếng Việt" : "Hiện tiếng Việt"}
          </button>
        </div>

        <ol className="space-y-2">
          {card.sentences.map(([en, vi], i) => {
            const open = allVi || showVi.has(i);
            return (
              <li key={i} className="flex items-start gap-2">
                <button
                  type="button"
                  aria-label="Nghe câu này"
                  onClick={() => speakEnglishText(en, "en-US", 0.85)}
                  className="mt-0.5 shrink-0 rounded-lg p-1 text-sky-600 hover:bg-sky-100 dark:hover:bg-slate-800"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setShowVi((prev) => {
                      const next = new Set(prev);
                      if (next.has(i)) next.delete(i);
                      else next.add(i);
                      return next;
                    })
                  }
                  className="text-left"
                  title="Bấm để xem nghĩa tiếng Việt"
                >
                  <span className="block text-base font-semibold text-slate-900 dark:text-white">{en}</span>
                  {open ? <span className="block text-sm text-slate-500 dark:text-slate-400">{vi}</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="text-[11px] font-semibold text-slate-400">Mẹo: bấm vào câu tiếng Anh để xem nghĩa.</p>

        <div className="space-y-2">
          {card.questions.map((q, i) => (
            <QuestionBlock
              key={i}
              seed={`${card.id}:${i}`}
              question={q}
              index={i}
              soundEnabled={soundEnabled}
              solved={solved[i]}
              onCorrect={() => solve(i)}
            />
          ))}
        </div>

        {finished ? (
          <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/30">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {wasDone ? "Em đã hoàn thành thẻ hôm nay rồi!" : `Tuyệt vời! +${EXPLORE_XP} XP`}
            </p>
            <p className="mt-2 text-sm text-amber-900 dark:text-amber-200">
              <strong>💡 Bạn có biết?</strong> {card.factVi}
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
};

const WeeklyReview: React.FC<{
  cards: ExploreCard[];
  done: boolean;
  soundEnabled: boolean;
  onComplete: () => void;
}> = ({ cards, done, soundEnabled, onComplete }) => {
  const questions = useMemo(
    () => cards.flatMap((c) => c.questions.map((q, i) => ({ card: c, q, seed: `${c.id}:review:${i}` }))),
    [cards]
  );
  const [solved, setSolved] = useState<boolean[]>(() => questions.map(() => done));
  const [finished, setFinished] = useState(done);
  const [wasDone] = useState(done);
  const [mode, setMode] = useState<"solo" | "family">("solo");
  const [familyDone, setFamilyDone] = useState(false);
  const count = solved.filter(Boolean).length;

  return (
    <div className="clay-card p-5 sm:p-6">
      <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">🧩 Chủ nhật: Ôn tập tuần cùng cả nhà</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        10 câu hỏi về 5 thẻ khám phá trong tuần. Rủ bố mẹ, anh chị em cùng trả lời nhé! Đã đúng {count}/10.
      </p>
      <div className="mt-3 inline-flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800" role="tablist" aria-label="Cách chơi">
        {([
          ["solo", "🧒 Em tự ôn"],
          ["family", "👨‍👩‍👧 Cả nhà cùng chơi"],
        ] as const).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-xl px-3 py-1.5 text-sm font-extrabold ${mode === m ? "bg-white text-sky-700 shadow dark:bg-slate-700 dark:text-sky-300" : "text-slate-600 dark:text-slate-300"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "family" ? (
        <div className="mt-4">
          <FamilyQuiz
            items={questions}
            soundEnabled={soundEnabled}
            onFinish={() => {
              setFamilyDone(true);
              if (!finished) {
                setFinished(true);
                if (!done) onComplete();
              }
            }}
          />
          {familyDone && !wasDone ? (
            <p className="mt-3 text-center text-sm font-extrabold text-emerald-700">Bài ôn tập tuần đã hoàn thành! +{REVIEW_XP} XP</p>
          ) : null}
        </div>
      ) : (
      <>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div className="h-full bg-emerald-400 transition-all" style={{ width: `${count * 10}%` }} />
      </div>
      <div className="mt-4 space-y-2">
        {questions.map((item, i) => (
          <div key={item.seed}>
            {i % 2 === 0 ? (
              <p className="mb-1 mt-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {THEME_INFO[item.card.theme].emoji} {item.card.titleEn}
              </p>
            ) : null}
            <QuestionBlock
              seed={item.seed}
              question={item.q}
              index={i}
              soundEnabled={soundEnabled}
              solved={solved[i]}
              onCorrect={() => {
                const next = [...solved];
                next[i] = true;
                setSolved(next);
                if (next.every(Boolean) && !finished) {
                  setFinished(true);
                  if (!done) onComplete();
                }
              }}
            />
          </div>
        ))}
      </div>
      {finished ? (
        <p className="mt-4 rounded-2xl bg-emerald-50 p-3 text-sm font-extrabold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
          🎉 {wasDone ? "Em đã ôn xong tuần này rồi!" : `Cả tuần đã được ôn trọn vẹn! +${REVIEW_XP} XP`}
        </p>
      ) : null}
      </>
      )}
    </div>
  );
};

export default ExploreToday;
