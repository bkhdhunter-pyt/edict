"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Zap,
  Puzzle,
  Trophy,
  Star,
  RefreshCw,
  Flame,
  Volume2,
  Swords,
} from "lucide-react";
import { BossBattle } from "./BossBattle";
import { ALL_SEED_WORDS, ISLAND_TOPICS, SGK_UNITS, SGK_GRADES, findDeck } from "@/data/islands";
import type { WordEntry } from "@/types/app";
import { playUiTone, speakEnglishText } from "@/lib/sound";

interface VocabularyGamesArenaProps {
  initialIslandId: string;
  soundEnabled: boolean;
  onCompleteIslandGame: (
    islandId: string,
    starsEarned: number,
    xpEarned: number,
    gameMode?: "quiz" | "match"
  ) => void;
  bossDefeated: string[];
  onBossResult: (deckId: string, won: boolean) => void;
}

interface QuizQuestion {
  target: WordEntry;
  promptViOrSentence: string;
  mode: "meaning" | "cloze";
  options: string[];
  correctAnswer: string;
}

interface MatchTile {
  id: string;
  pairKey: string;
  label: string;
  kind: "en" | "vi";
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const QUIZ_LENGTH = 10;

/** Chọn 3 đáp án nhiễu khác cả từ lẫn nghĩa, ưu tiên cùng chủ đề */
function pickDistractors(target: WordEntry): WordEntry[] {
  const usedWords = new Set([target.word.toLowerCase()]);
  const usedMeanings = new Set([target.meaningVi.toLowerCase()]);
  const sameTopic = ALL_SEED_WORDS.filter((w) => w.topicId === target.topicId);
  const pool = [...shuffleArray(sameTopic), ...shuffleArray(ALL_SEED_WORDS)];
  const result: WordEntry[] = [];
  for (const w of pool) {
    const wk = w.word.toLowerCase();
    const mk = w.meaningVi.toLowerCase();
    if (usedWords.has(wk) || usedMeanings.has(mk)) continue;
    usedWords.add(wk);
    usedMeanings.add(mk);
    result.push(w);
    if (result.length === 3) break;
  }
  return result;
}

export const VocabularyGamesArena: React.FC<VocabularyGamesArenaProps> = ({
  initialIslandId,
  soundEnabled,
  onCompleteIslandGame,
  bossDefeated,
  onBossResult,
}) => {
  const [selectedIslandId, setSelectedIslandId] = useState<string>(initialIslandId);
  const [gameMode, setGameMode] = useState<"quiz" | "match" | "boss">("quiz");
  const [roundSeed, setRoundSeed] = useState(0);

  useEffect(() => {
    setSelectedIslandId(initialIslandId);
    setRoundSeed((s) => s + 1);
  }, [initialIslandId]);

  const activeIsland = useMemo(
    () => findDeck(selectedIslandId),
    [selectedIslandId]
  );

  /* ---------------- GAME 1: QUIZ TIA CHỚP ---------------- */
  const quizQuestions: QuizQuestion[] = useMemo(() => {
    void roundSeed;
    const words = shuffleArray(activeIsland.words).slice(0, QUIZ_LENGTH);
    return words.map((target, index) => {
      const distractors = pickDistractors(target);

      const ex = target.examples[0]?.en ?? "";
      const regex = new RegExp(`\\b${target.word}\\b`, "i");
      const canCloze = index % 2 === 1 && regex.test(ex);

      if (canCloze) {
        const blanked = ex.replace(regex, "_______");
        const options = shuffleArray([
          target.word,
          ...distractors.map((d) => d.word),
        ]);
        return {
          target,
          promptViOrSentence: blanked,
          mode: "cloze",
          options,
          correctAnswer: target.word,
        };
      }

      const options = shuffleArray([
        target.meaningVi,
        ...distractors.map((d) => d.meaningVi),
      ]);
      return {
        target,
        promptViOrSentence: target.word,
        mode: "meaning",
        options,
        correctAnswer: target.meaningVi,
      };
    });
  }, [activeIsland, roundSeed]);

  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  /* ---------------- GAME 2: GHÉP CẶP SAO BIỂN ---------------- */
  const matchTiles: MatchTile[] = useMemo(() => {
    void roundSeed;
    const chosen = shuffleArray(activeIsland.words).slice(0, 6);
    const tiles: MatchTile[] = [];
    chosen.forEach((w) => {
      tiles.push({
        id: `en-${w.word}`,
        pairKey: w.word,
        label: w.word,
        kind: "en",
      });
      tiles.push({
        id: `vi-${w.word}`,
        pairKey: w.word,
        label: w.meaningVi,
        kind: "vi",
      });
    });
    return shuffleArray(tiles);
  }, [activeIsland, roundSeed]);

  const [pickedTileIds, setPickedTileIds] = useState<string[]>([]);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchDone, setMatchDone] = useState(false);

  const resetCurrentGame = useCallback(() => {
    setRoundSeed((s) => s + 1);
    setQIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setCombo(0);
    setQuizDone(false);
    setPickedTileIds([]);
    setMatchedKeys([]);
    setMoves(0);
    setMatchDone(false);
  }, []);

  const handleChooseQuizOption = useCallback(
    (opt: string) => {
      if (selectedOption !== null) return;
      const currentQ = quizQuestions[qIndex];
      if (!currentQ) return;

      setSelectedOption(opt);
      const isRight = opt === currentQ.correctAnswer;
      const nextCorrect = isRight ? correctCount + 1 : correctCount;

      if (isRight) {
        playUiTone("correct", soundEnabled);
        setCorrectCount(nextCorrect);
        setCombo((c) => c + 1);
      } else {
        playUiTone("wrong", soundEnabled);
        setCombo(0);
      }

      setTimeout(() => {
        if (qIndex + 1 >= quizQuestions.length) {
          setQuizDone(true);
          const ratio = nextCorrect / quizQuestions.length;
          const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : 1;
          const xp = 20 + nextCorrect * 5;
          onCompleteIslandGame(activeIsland.id, stars, xp, "quiz");
        } else {
          setQIndex((prev) => prev + 1);
          setSelectedOption(null);
        }
      }, 900);
    },
    [
      activeIsland.id,
      correctCount,
      onCompleteIslandGame,
      qIndex,
      quizQuestions,
      selectedOption,
      soundEnabled,
    ]
  );

  const handlePickTile = useCallback(
    (tile: MatchTile) => {
      if (
        matchedKeys.includes(tile.pairKey) ||
        pickedTileIds.includes(tile.id) ||
        pickedTileIds.length >= 2
      ) {
        return;
      }

      if (tile.kind === "en") {
        speakEnglishText(tile.label, "en-US", 0.95);
      }

      const nextPicked = [...pickedTileIds, tile.id];
      setPickedTileIds(nextPicked);

      if (nextPicked.length === 2) {
        const nextMoves = moves + 1;
        setMoves(nextMoves);
        const firstTile = matchTiles.find((t) => t.id === nextPicked[0]);
        const secondTile = tile;

        if (firstTile && firstTile.pairKey === secondTile.pairKey) {
          playUiTone("correct", soundEnabled);
          const updatedMatched = [...matchedKeys, tile.pairKey];
          setMatchedKeys(updatedMatched);
          setPickedTileIds([]);

          if (updatedMatched.length === matchTiles.length / 2) {
            setMatchDone(true);
            const stars = nextMoves <= 8 ? 3 : nextMoves <= 12 ? 2 : 1;
            onCompleteIslandGame(activeIsland.id, stars, 40, "match");
          }
        } else {
          playUiTone("wrong", soundEnabled);
          setTimeout(() => {
            setPickedTileIds([]);
          }, 650);
        }
      }
    },
    [
      activeIsland.id,
      matchTiles,
      matchedKeys,
      moves,
      onCompleteIslandGame,
      pickedTileIds,
      soundEnabled,
    ]
  );

  const currentQuestion = quizQuestions[qIndex];

  return (
    <div className="space-y-6">
      {/* Thanh chọn Đảo & Chế độ Game */}
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Đấu Trường Mini-Game Săn Sao Đảo Từ Vựng
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Vượt qua thử thách để nhận tới <strong>+50 XP</strong> (chơi lại bài cũ được ít XP hơn, mỗi ngày tính 1 lần) và thắp sáng đủ <strong>3 Sao Vàng</strong> trên từng Hòn Đảo!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="game-island-select" className="sr-only">
              Chọn hòn đảo để chơi game
            </label>
            <select
              id="game-island-select"
              value={selectedIslandId}
              onChange={(e) => {
                setSelectedIslandId(e.target.value);
                resetCurrentGame();
              }}
              className="h-11 cursor-pointer rounded-xl border-2 border-sky-200 bg-white px-3.5 text-sm font-bold text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <optgroup label="Đảo chủ đề">
                {ISLAND_TOPICS.map((isl) => (
                  <option key={isl.id} value={isl.id}>
                    {isl.nameVi} ({isl.cefr})
                  </option>
                ))}
              </optgroup>
              {SGK_GRADES.map((g) => (
                <optgroup key={g} label={`SGK Lớp ${g}`}>
                  {SGK_UNITS.filter((u) => u.grade === g).map((u) => (
                    <option key={u.id} value={u.id}>
                      Unit {u.unitNo}: {u.nameEn}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setGameMode("quiz");
                resetCurrentGame();
              }}
              className={
                gameMode === "quiz"
                  ? "clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
                  : "clay-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200"
              }
            >
              <Zap className="h-4 w-4" />
              <span>Trắc Nghiệm Tia Chớp</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGameMode("match");
                resetCurrentGame();
              }}
              className={
                gameMode === "match"
                  ? "clay-btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
                  : "clay-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200"
              }
            >
              <Puzzle className="h-4 w-4" />
              <span>Ghép Cặp Sao Biển</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGameMode("boss");
                resetCurrentGame();
              }}
              className={
                gameMode === "boss"
                  ? "clay-btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
                  : "clay-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200"
              }
            >
              <Swords className="h-4 w-4" />
              <span>Đấu Boss {bossDefeated.includes(activeIsland.id) ? "👑" : ""}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Khu vực chơi Game */}
      {gameMode === "boss" ? (
        <BossBattle
          key={`${activeIsland.id}-${roundSeed}`}
          deck={activeIsland}
          soundEnabled={soundEnabled}
          alreadyDefeated={bossDefeated.includes(activeIsland.id)}
          onFinish={(won) => onBossResult(activeIsland.id, won)}
        />
      ) : gameMode === "quiz" ? (
        quizDone ? (
          <div className="clay-card p-8 text-center">
            <Trophy className="mx-auto h-14 w-14 text-amber-500" />
            <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
              Hoàn thành Thử Thách Tia Chớp!
            </h3>
            <p className="mt-1 text-base font-bold text-sky-700 dark:text-sky-300">
              Đúng {correctCount}/{quizQuestions.length} câu · Nhận XP thưởng!
            </p>
            <div className="mt-3 flex justify-center gap-1.5">
              {[1, 2, 3].map((s) => {
                const earned =
                  correctCount / quizQuestions.length >= 0.9
                    ? 3
                    : correctCount / quizQuestions.length >= 0.65
                    ? 2
                    : 1;
                return (
                  <Star
                    key={s}
                    className={`h-8 w-8 ${
                      s <= earned
                        ? "fill-amber-400 text-amber-500"
                        : "text-slate-300 dark:text-slate-600"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetCurrentGame}
              className="clay-btn-gold mt-6 inline-flex items-center gap-2 px-6 py-3 text-base"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Chơi ván mới</span>
            </button>
          </div>
        ) : currentQuestion ? (
          <div className="clay-card mx-auto max-w-2xl p-6 sm:p-8">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-900 dark:bg-sky-900/60 dark:text-sky-200">
                Câu {qIndex + 1} / {quizQuestions.length}
              </span>
              {combo >= 2 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-3 py-1 text-amber-950">
                  <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-600" />
                  Combo x{combo}!
                </span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  Đúng: {correctCount}
                </span>
              )}
            </div>

            <div className="mt-5 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {currentQuestion.mode === "cloze"
                  ? "Điền từ thích hợp vào chỗ trống trong câu"
                  : "Chọn nghĩa tiếng Việt chuẩn nhất của từ"}
              </p>

              <div className="mt-2 flex items-center justify-center gap-2">
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  {currentQuestion.promptViOrSentence}
                </h3>
                {currentQuestion.mode === "meaning" ? (
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglishText(currentQuestion.target.word, "en-US", 0.9)
                    }
                    aria-label="Nghe từ"
                    className="cursor-pointer rounded-xl p-2 text-sky-600 hover:bg-sky-100 dark:text-sky-400 dark:hover:bg-slate-800"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                ) : null}
              </div>

              {currentQuestion.mode === "cloze" ? (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Gợi ý nghĩa: {currentQuestion.target.meaningVi}
                </p>
              ) : null}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt) => {
                const isPicked = selectedOption === opt;
                const isAnswer = opt === currentQuestion.correctAnswer;

                let btnStyle =
                  "clay-btn-ghost p-4 text-left text-sm font-bold text-slate-800 dark:text-slate-100";
                if (selectedOption !== null) {
                  if (isAnswer) {
                    btnStyle =
                      "rounded-2xl border-2 border-emerald-500 bg-emerald-100 p-4 text-left text-sm font-extrabold text-emerald-950 dark:bg-emerald-900/60 dark:text-emerald-100";
                  } else if (isPicked) {
                    btnStyle =
                      "rounded-2xl border-2 border-rose-500 bg-rose-100 p-4 text-left text-sm font-extrabold text-rose-950 dark:bg-rose-900/60 dark:text-rose-100";
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={selectedOption !== null}
                    onClick={() => handleChooseQuizOption(opt)}
                    className={btnStyle}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null
      ) : matchDone ? (
        <div className="clay-card p-8 text-center">
          <Trophy className="mx-auto h-14 w-14 text-amber-500" />
          <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            Ghép Xong Toàn Bộ Sao Biển!
          </h3>
          <p className="mt-1 text-base font-bold text-sky-700 dark:text-sky-300">
            Hoàn thành sau {moves} lượt lật · Nhận XP thưởng!
          </p>
          <button
            type="button"
            onClick={resetCurrentGame}
            className="clay-btn-gold mt-6 inline-flex items-center gap-2 px-6 py-3 text-base"
          >
            <RefreshCw className="h-5 w-5" />
            <span>Ghép ván mới</span>
          </button>
        </div>
      ) : (
        <div className="clay-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between text-sm font-bold">
            <span className="text-slate-700 dark:text-slate-200">
              Đã ghép đúng: {matchedKeys.length} / {matchTiles.length / 2} cặp
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
              Số lượt chọn: {moves}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {matchTiles.map((tile) => {
              const isMatched = matchedKeys.includes(tile.pairKey);
              const isSelected = pickedTileIds.includes(tile.id);

              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handlePickTile(tile)}
                  className={`min-h-24 rounded-2xl border-2 p-3 text-center text-sm font-extrabold transition ${
                    isMatched
                      ? "border-emerald-400 bg-emerald-100/80 text-emerald-900 opacity-60 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : isSelected
                      ? "clay-btn-gold scale-[1.02]"
                      : "clay-btn-ghost text-slate-800 dark:text-slate-100"
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {tile.kind === "en" ? "English" : "Tiếng Việt"}
                  </span>
                  <span className="mt-1 block">{tile.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default VocabularyGamesArena;
