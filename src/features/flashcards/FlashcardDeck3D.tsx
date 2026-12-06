"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  RotateCw,
  Volume2,
  Sparkles,
  Brain,
  CheckCircle2,
  RefreshCcw,
} from "lucide-react";
import type { SavedWordItem, WordEntry } from "@/types/app";
import { ISLAND_TOPICS, SGK_UNITS, SGK_GRADES, findDeck } from "@/data/islands";
import { playUiTone, speakEnglishText } from "@/lib/sound";

interface FlashcardDeck3DProps {
  initialDeckId: string;
  savedWords: SavedWordItem[];
  onRateWord: (entry: WordEntry, rating: "forgot" | "good" | "easy") => void;
  soundEnabled: boolean;
  onEarnXp: (
    amount: number,
    reason: string,
    statKey?: "flashcardsReviewed",
    activityKey?: string
  ) => void;
}

export const FlashcardDeck3D: React.FC<FlashcardDeck3DProps> = ({
  initialDeckId,
  savedWords,
  onRateWord,
  soundEnabled,
  onEarnXp,
}) => {
  const [selectedDeck, setSelectedDeck] = useState<string>(initialDeckId);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completedSession, setCompletedSession] = useState(false);

  useEffect(() => {
    setSelectedDeck(initialDeckId);
    setCardIndex(0);
    setIsFlipped(false);
    setCompletedSession(false);
  }, [initialDeckId]);

  const dueSrsWords = useMemo(() => {
    const now = Date.now();
    return savedWords
      .filter((w) => w.nextReviewAt <= now || w.isHard)
      .map((w) => w.entry);
  }, [savedWords]);

  const deckWords: WordEntry[] = useMemo(() => {
    if (selectedDeck === "srs-due") {
      return dueSrsWords.length > 0
        ? dueSrsWords
        : ISLAND_TOPICS[0].words;
    }
    if (selectedDeck === "notebook") {
      return savedWords.length > 0
        ? savedWords.map((w) => w.entry)
        : ISLAND_TOPICS[0].words;
    }
    return findDeck(selectedDeck).words;
  }, [selectedDeck, dueSrsWords, savedWords]);

  const currentCard = deckWords[cardIndex] ?? deckWords[0];

  const handleFlip = useCallback(() => {
    playUiTone("flip", soundEnabled);
    setIsFlipped((prev) => !prev);
  }, [soundEnabled]);

  const handleRate = useCallback(
    (rating: "forgot" | "good" | "easy") => {
      if (!currentCard) return;
      onRateWord(currentCard, rating);

      // Mỗi thẻ: lần đầu 15 XP, ôn lại ít dần; mỗi ngày chỉ tính 1 lần (bất kể chọn nút nào)
      playUiTone(rating === "forgot" ? "flip" : "correct", soundEnabled);
      onEarnXp(
        15,
        `Ôn thẻ Flashcard "${currentCard.word}"`,
        "flashcardsReviewed",
        `fc:${currentCard.word.toLowerCase()}`
      );

      setIsFlipped(false);
      if (cardIndex + 1 >= deckWords.length) {
        setCompletedSession(true);
      } else {
        setCardIndex((prev) => prev + 1);
      }
    },
    [cardIndex, currentCard, deckWords.length, onEarnXp, onRateWord, soundEnabled]
  );

  const handleRestart = useCallback(() => {
    setCardIndex(0);
    setIsFlipped(false);
    setCompletedSession(false);
  }, []);

  return (
    <div className="space-y-6">
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Thẻ Lật 3D Flashcard & Ôn Tập Ngắt Quãng (SRS)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Bấm vào thẻ để lật mặt sau 3D, sau đó tự đánh giá mức độ nhớ để hệ thống hẹn lịch nhắc ôn tối ưu!
            </p>
          </div>

          <div>
            <label htmlFor="flashcard-deck-select" className="sr-only">
              Chọn bộ thẻ Flashcard
            </label>
            <select
              id="flashcard-deck-select"
              value={selectedDeck}
              onChange={(e) => {
                setSelectedDeck(e.target.value);
                setCardIndex(0);
                setIsFlipped(false);
                setCompletedSession(false);
              }}
              className="h-11 cursor-pointer rounded-xl border-2 border-sky-200 bg-white px-3.5 text-sm font-bold text-slate-800 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="srs-due">
                Ôn tập thông minh đến hạn ({dueSrsWords.length} từ)
              </option>
              <option value="notebook">
                Sổ Tay Kho Báu của em ({savedWords.length} từ)
              </option>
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
          </div>
        </div>

        {/* Thanh tiến độ bộ thẻ */}
        <div className="mt-4 flex items-center gap-3">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-sky-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-amber-400 transition-all duration-300"
              style={{
                width: `${
                  completedSession
                    ? 100
                    : Math.round(((cardIndex + 1) / deckWords.length) * 100)
                }%`,
              }}
            />
          </div>
          <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
            {completedSession
              ? `${deckWords.length}/${deckWords.length}`
              : `${cardIndex + 1}/${deckWords.length}`}
          </span>
        </div>
      </div>

      {completedSession ? (
        <div className="clay-card p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
            Hoàn thành xuất sắc bộ thẻ hôm nay!
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Các từ em đánh giá đều đã được cập nhật lịch nhắc ôn tập thông minh trong Sổ Tay Kho Báu.
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="clay-btn-gold mt-5 inline-flex items-center gap-2 px-6 py-3 text-base"
          >
            <RefreshCcw className="h-5 w-5" />
            <span>Ôn lại bộ thẻ một vòng nữa</span>
          </button>
        </div>
      ) : currentCard ? (
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Vùng lật thẻ 3D */}
          <div className="perspective-1000 h-80 w-full sm:h-88">
            <div
              onClick={handleFlip}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleFlip();
                }
              }}
              className={`preserve-3d relative h-full w-full cursor-pointer transition-transform duration-500 ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Mặt trước: Từ tiếng Anh + IPA */}
              <div className="clay-card backface-hidden absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-200 px-3 py-0.5 text-xs font-extrabold text-amber-950">
                    CEFR {currentCard.cefr}
                  </span>
                  <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-bold italic text-sky-900 dark:bg-sky-900/60 dark:text-sky-200">
                    {currentCard.partOfSpeech}
                  </span>
                </div>

                {currentCard.emoji && (
                  <div className="mt-3 text-6xl leading-none" aria-hidden="true">
                    {currentCard.emoji}
                  </div>
                )}
                <h3 className="mt-4 text-4xl font-extrabold text-sky-700 dark:text-sky-300 sm:text-5xl">
                  {currentCard.word}
                </h3>
                <p className="mt-2 text-base font-semibold text-slate-500 dark:text-slate-400">
                  {currentCard.ipaUs}
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakEnglishText(currentCard.word, "en-US", 0.9);
                  }}
                  className="clay-btn-ghost mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm text-slate-800 dark:text-slate-100"
                >
                  <Volume2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <span>Nghe phát âm</span>
                </button>

                <p className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Chạm vào thẻ để lật xem nghĩa & bí kíp nhớ</span>
                </p>
              </div>

              {/* Mặt sau: Nghĩa tiếng Việt + Ví dụ + Mẹo nhớ */}
              <div className="clay-card backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-amber-50 via-white to-sky-50 p-6 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-sky-700 dark:text-sky-300">
                      {currentCard.word} ({currentCard.partOfSpeech})
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                      <Brain className="h-3.5 w-3.5" />
                      Mặt giải nghĩa
                    </span>
                  </div>

                  <h4 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                    {currentCard.meaningVi}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {currentCard.explanationVi}
                  </p>

                  {currentCard.examples[0] ? (
                    <div className="mt-3 rounded-xl border border-sky-200 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-800/80">
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        “{currentCard.examples[0].en}”
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        → {currentCard.examples[0].vi}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="rounded-xl bg-amber-100/80 px-3.5 py-2 text-xs font-semibold text-amber-950 dark:bg-amber-500/20 dark:text-amber-200">
                  <strong>Mẹo nhớ:</strong> {currentCard.mnemonicVi}
                </div>
              </div>
            </div>
          </div>

          {/* 3 Nút đánh giá mức độ nhớ Spaced Repetition */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => handleRate("forgot")}
              className="clay-btn-ghost border-rose-300 py-3 text-sm text-rose-700 hover:border-rose-400 dark:border-rose-800 dark:text-rose-300"
            >
              Chưa nhớ kỹ · Ôn lại sớm
            </button>

            <button
              type="button"
              onClick={() => handleRate("good")}
              className="clay-btn-primary py-3 text-sm"
            >
              Nhớ khá tốt · Hẹn mai ôn
            </button>

            <button
              type="button"
              onClick={() => handleRate("easy")}
              className="clay-btn-gold inline-flex items-center justify-center gap-1.5 py-3 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>Thuộc làu làu</span>
            </button>
          </div>
          <p className="mt-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            Mỗi thẻ: lần đầu +15 XP, các lần ôn sau ít dần · mỗi ngày chỉ tính điểm 1 lần. Hãy chọn thật đúng mức em nhớ nhé!
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default FlashcardDeck3D;
