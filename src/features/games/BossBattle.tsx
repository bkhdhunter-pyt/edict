"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Heart, RefreshCw, Swords, Volume2 } from "lucide-react";
import type { IslandTopic, WordEntry } from "@/types/app";
import { ALL_SEED_WORDS } from "@/data/islands";
import { playUiTone, speakEnglishText } from "@/lib/sound";
import StarFoxMascot from "@/components/StarFoxMascot";

const BOSS_HP = 10;
const PLAYER_HEARTS = 3;

const BOSSES = [
  { emoji: "🐙", name: "Bạch Tuộc Quên Từ" },
  { emoji: "🦈", name: "Cá Mập Chính Tả" },
  { emoji: "🐉", name: "Rồng Biển Ngữ Pháp" },
  { emoji: "🦀", name: "Cua Khổng Lồ Lười Học" },
  { emoji: "👾", name: "Quái Vật Mất Tập Trung" },
];

type QType = "meaning" | "reverse" | "listen" | "cloze";

interface BossQuestion {
  type: QType;
  target: WordEntry;
  prompt: string;
  options: string[];
  answer: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickOthers(target: WordEntry, deck: WordEntry[]): WordEntry[] {
  const seenW = new Set([target.word.toLowerCase()]);
  const seenM = new Set([target.meaningVi.toLowerCase()]);
  const out: WordEntry[] = [];
  for (const w of [...shuffle(deck), ...shuffle(ALL_SEED_WORDS)]) {
    const wk = w.word.toLowerCase();
    const mk = w.meaningVi.toLowerCase();
    if (seenW.has(wk) || seenM.has(mk)) continue;
    seenW.add(wk);
    seenM.add(mk);
    out.push(w);
    if (out.length === 3) break;
  }
  return out;
}

function buildQuestions(deck: IslandTopic): BossQuestion[] {
  const words = shuffle(deck.words);
  const list: BossQuestion[] = [];
  // Đủ câu hỏi cho tối đa BOSS_HP + PLAYER_HEARTS lượt
  for (let i = 0; i < BOSS_HP + PLAYER_HEARTS; i++) {
    const target = words[i % words.length];
    const others = pickOthers(target, deck.words);
    const example = target.examples[0]?.en ?? "";
    const escaped = target.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "i");
    const types: QType[] = ["meaning", "reverse", "listen"];
    if (re.test(example)) types.push("cloze");
    const type = i === 0 ? "meaning" : types[Math.floor(Math.random() * types.length)];

    if (type === "meaning") {
      list.push({
        type,
        target,
        prompt: target.word,
        options: shuffle([target.meaningVi, ...others.map((o) => o.meaningVi)]),
        answer: target.meaningVi,
      });
    } else if (type === "reverse") {
      list.push({
        type,
        target,
        prompt: target.meaningVi,
        options: shuffle([target.word, ...others.map((o) => o.word)]),
        answer: target.word,
      });
    } else if (type === "listen") {
      list.push({
        type,
        target,
        prompt: "Nghe và chọn từ đúng",
        options: shuffle([target.word, ...others.map((o) => o.word)]),
        answer: target.word,
      });
    } else {
      list.push({
        type,
        target,
        prompt: example.replace(re, "_______"),
        options: shuffle([target.word, ...others.map((o) => o.word)]),
        answer: target.word,
      });
    }
  }
  return list;
}

interface BossBattleProps {
  deck: IslandTopic;
  soundEnabled: boolean;
  alreadyDefeated: boolean;
  onFinish: (won: boolean) => void;
}

export const BossBattle: React.FC<BossBattleProps> = ({
  deck,
  soundEnabled,
  alreadyDefeated,
  onFinish,
}) => {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => {
    void round;
    return buildQuestions(deck);
  }, [deck, round]);
  const boss = useMemo(() => {
    let h = 0;
    for (const ch of deck.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return BOSSES[h % BOSSES.length];
  }, [deck.id]);

  const [qIndex, setQIndex] = useState(0);
  const [bossHp, setBossHp] = useState(BOSS_HP);
  const [hearts, setHearts] = useState(PLAYER_HEARTS);
  const [combo, setCombo] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [hitText, setHitText] = useState<string | null>(null);
  const [result, setResult] = useState<"won" | "lost" | null>(null);

  const q = questions[qIndex];

  const restart = useCallback(() => {
    setRound((r) => r + 1);
    setQIndex(0);
    setBossHp(BOSS_HP);
    setHearts(PLAYER_HEARTS);
    setCombo(0);
    setPicked(null);
    setHitText(null);
    setResult(null);
  }, []);

  const choose = useCallback(
    (opt: string) => {
      if (picked !== null || result || !q) return;
      setPicked(opt);
      const right = opt === q.answer;
      let nextHp = bossHp;
      let nextHearts = hearts;
      if (right) {
        const crit = combo + 1 >= 3;
        const dmg = crit ? 2 : 1;
        nextHp = Math.max(0, bossHp - dmg);
        setCombo((c) => c + 1);
        setHitText(crit ? `💥 Đòn chí mạng! -${dmg}` : `⚔️ Trúng đòn! -${dmg}`);
        playUiTone("correct", soundEnabled);
      } else {
        nextHearts = hearts - 1;
        setCombo(0);
        setHitText("💔 Boss phản đòn!");
        playUiTone("wrong", soundEnabled);
      }
      setBossHp(nextHp);
      setHearts(nextHearts);

      setTimeout(
        () => {
          setPicked(null);
          setHitText(null);
          if (nextHp <= 0) {
            setResult("won");
            onFinish(true);
          } else if (nextHearts <= 0 || qIndex + 1 >= questions.length) {
            setResult("lost");
            onFinish(false);
          } else {
            setQIndex((i) => i + 1);
          }
        },
        right ? 800 : 1500
      );
    },
    [bossHp, combo, hearts, onFinish, picked, q, qIndex, questions.length, result, soundEnabled]
  );

  if (result) {
    return (
      <div className="clay-card p-8 text-center">
        <div className="text-6xl">{result === "won" ? "🏆" : boss.emoji}</div>
        <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
          {result === "won"
            ? `Em đã hạ gục ${boss.name}!`
            : `${boss.name} vẫn còn đứng vững...`}
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {result === "won"
            ? alreadyDefeated
              ? "Chiến thắng lần nữa, quá đỉnh! (+30 XP)"
              : "Lần đầu hạ Boss: +100 XP, 3 Sao Vàng và Vương Miện cho bộ từ này!"
            : "Ôn lại từ bằng Flashcard rồi quay lại phục thù nhé! (+10 XP vì đã dũng cảm)"}
        </p>
        <button
          type="button"
          onClick={restart}
          className="clay-btn-primary mt-5 inline-flex items-center gap-2 px-6 py-3 text-base"
        >
          <RefreshCw className="h-4 w-4" />
          Đấu lại
        </button>
      </div>
    );
  }

  if (!q) return <></>;

  const hpPct = Math.round((bossHp / BOSS_HP) * 100);

  return (
    <div className="clay-card p-5 sm:p-7">
      {/* Thanh máu */}
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <div className="flex items-center gap-2">
          <StarFoxMascot mood={picked && picked === q.answer ? "celebrating" : "happy"} size={64} />
          <div>
            <p className="text-xs font-extrabold text-slate-600 dark:text-slate-300">Cáo Sao</p>
            <div className="flex gap-0.5">
              {Array.from({ length: PLAYER_HEARTS }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-5 w-5 ${i < hearts ? "fill-rose-500 text-rose-500" : "text-slate-300 dark:text-slate-600"}`}
                />
              ))}
            </div>
          </div>
        </div>
        <Swords className="mx-auto hidden h-7 w-7 text-amber-500 sm:block" />
        <div className="text-right">
          <p className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {boss.name} <span className="text-3xl align-middle">{boss.emoji}</span>
          </p>
          <div className="mt-1 h-4 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="ml-auto h-full rounded-full bg-gradient-to-l from-rose-500 to-orange-400 transition-all duration-500"
              style={{ width: `${hpPct}%` }}
            />
          </div>
          <p className="mt-0.5 text-[11px] font-bold text-slate-500">Máu Boss: {bossHp}/{BOSS_HP}</p>
        </div>
      </div>

      <div className="mt-2 h-6 text-center text-sm font-extrabold text-amber-600 dark:text-amber-300">
        {hitText ?? (combo >= 2 ? `🔥 Combo x${combo} — đúng thêm 1 câu để tung đòn chí mạng!` : "")}
      </div>

      {/* Câu hỏi */}
      <div className="mt-2 rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-5 text-center dark:border-slate-700 dark:bg-slate-800/60">
        <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
          {q.type === "meaning"
            ? "Từ này nghĩa là gì?"
            : q.type === "reverse"
              ? "Chọn từ tiếng Anh đúng"
              : q.type === "listen"
                ? "Nghe phát âm"
                : "Điền từ vào chỗ trống"}
        </p>
        {q.type === "listen" ? (
          <button
            type="button"
            onClick={() => speakEnglishText(q.target.word, "en-US", 0.85)}
            className="clay-btn-primary mt-3 inline-flex items-center gap-2 px-6 py-3 text-base"
          >
            <Volume2 className="h-5 w-5" /> Bấm để nghe
          </button>
        ) : (
          <p className={`mt-2 font-extrabold text-slate-900 dark:text-white ${q.type === "cloze" ? "text-lg" : "text-3xl"}`}>
            {q.prompt}
          </p>
        )}
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {q.options.map((opt) => {
          const isAnswer = opt === q.answer;
          const isPicked = opt === picked;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(opt)}
              className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition ${
                picked === null
                  ? "cursor-pointer border-sky-200 bg-white hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  : isAnswer
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                    : isPicked
                      ? "border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                      : "border-slate-200 opacity-60 dark:border-slate-800 dark:text-slate-300"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
