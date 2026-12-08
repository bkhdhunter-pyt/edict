"use client";

import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { scrollToSectionSoon } from "@/lib/scroll";
import {
  Search,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  Flame,
  Volume2,
  Lightbulb,
  Send,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Loader2,
} from "lucide-react";
import type {
  SavedWordItem,
  SentenceCheckResult,
  WordEntry,
} from "@/types/app";
import { ALL_SEED_WORDS, SGK_UNITS, findSeedWord } from "@/data/islands";
import { getTodayIso } from "@/lib/storage";
import { needsKidVersion } from "@/lib/audience";
import { lookupWord } from "@/lib/lookup";
import { speakEnglishText, playUiTone } from "@/lib/sound";
import { PronunciationPractice } from "@/features/pronunciation/PronunciationPractice";
import StarFoxMascot from "@/components/StarFoxMascot";

interface DictionaryPanelProps {
  activeWord: WordEntry;
  onSelectWordEntry: (entry: WordEntry, isNewLookup: boolean) => void;
  savedWords: SavedWordItem[];
  onToggleSaveWord: (entry: WordEntry) => void;
  onToggleHardWord: (entry: WordEntry) => void;
  customApiKey: string;
  onOpenSettings: () => void;
  soundEnabled: boolean;
  onEarnXp: (
    amount: number,
    reason: string,
    statKey?: "sentencesChecked",
    activityKey?: string
  ) => void;
  /** Lớp của bé: gợi ý từ hợp lứa tuổi */
  learnerGrade?: number;
  /** Hiện ngay lời giải có sẵn trong lúc chờ AI viết bản đầy đủ / dễ hiểu hơn */
  onPreviewEntry?: (entry: WordEntry) => void;
  /** Trang chính đang chờ AI viết lại từ đang mở */
  aiPending?: boolean;
  /** Tăng lên mỗi khi bé mở một từ mới → tự cuộn tới thẻ từ */
  focusToken?: number;
}

const QUICK_SUGGESTIONS = [
  "curious",
  "perseverance",
  "environment",
  "breathtaking",
  "grateful",
  "invention",
  "ambition",
  "nutritious",
];

/** Gợi ý 8 từ trong sách của lớp bé đang học, mỗi ngày đổi một bộ */
function getGradeSuggestions(grade: number | undefined): Array<{ word: string; emoji?: string }> {
  if (!grade || grade > 6) return QUICK_SUGGESTIONS.map((word) => ({ word }));
  const seen = new Set<string>();
  const pool = SGK_UNITS.filter((u) => u.grade === grade)
    .flatMap((u) => u.words)
    .filter((w) => {
      const key = w.word.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  if (pool.length === 0) return QUICK_SUGGESTIONS.map((word) => ({ word }));
  let hash = 0;
  for (const ch of getTodayIso()) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const step = 7; // nhảy cách quãng để 8 từ thuộc nhiều Unit khác nhau
  return Array.from({ length: Math.min(8, pool.length) }, (_, i) => {
    const w = pool[(hash + i * step * 8) % pool.length];
    return { word: w.word, emoji: w.emoji };
  }).filter((w, i, arr) => arr.findIndex((x) => x.word === w.word) === i);
}

export const DictionaryPanel: React.FC<DictionaryPanelProps> = ({
  activeWord,
  onSelectWordEntry,
  savedWords,
  onToggleSaveWord,
  onToggleHardWord,
  customApiKey,
  onOpenSettings,
  soundEnabled,
  onEarnXp,
  learnerGrade,
  onPreviewEntry,
  aiPending = false,
  focusToken = 0,
}) => {
  const wordCardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (focusToken > 0) scrollToSectionSoon(() => wordCardRef.current);
  }, [focusToken]);
  const suggestions = useMemo(() => getGradeSuggestions(learnerGrade), [learnerGrade]);
  const isPrimary = learnerGrade !== undefined && learnerGrade <= 5;
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [needsApiKey, setNeedsApiKey] = useState(false);

  // Trạng thái tự đặt câu với từ đang tra
  const [studentSentence, setStudentSentence] = useState("");
  const [isCheckingSentence, setIsCheckingSentence] = useState(false);
  const [sentenceResult, setSentenceResult] =
    useState<SentenceCheckResult | null>(null);
  const [sentenceError, setSentenceError] = useState<string | null>(null);

  const savedRecord = useMemo(
    () =>
      savedWords.find(
        (item) =>
          item.entry.word.toLowerCase() === activeWord.word.toLowerCase()
      ),
    [savedWords, activeWord.word]
  );

  const matchingSuggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const seen = new Set<string>();
    return ALL_SEED_WORDS.filter((w) => {
      const key = w.word.toLowerCase();
      if (seen.has(key)) return false;
      const hit =
        key.includes(trimmed) || w.meaningVi.toLowerCase().includes(trimmed);
      if (hit) seen.add(key);
      return hit;
    }).slice(0, 6);
  }, [query]);

  const executeLookup = useCallback(
    async (rawTarget: string) => {
      const target = rawTarget.trim();
      if (!target) return;

      setErrorMessage(null);
      setNeedsApiKey(false);
      setSentenceResult(null);
      setSentenceError(null);
      setStudentSentence("");

      // Tra theo thứ tự: từ có sẵn → bộ nhớ đệm → Gemini AI → bản rút gọn
      const seed = findSeedWord(target);
      const instant = seed && !seed.isLite && !isPrimary;
      if (!instant) {
        setIsLoading(true);
        // Có sẵn bản ngắn / bản cấp 2 → cho bé đọc ngay, AI viết xong sẽ tự thay vào
        if (seed && onPreviewEntry) onPreviewEntry(seed);
      }
      try {
        const result = await lookupWord(target, customApiKey, learnerGrade);
        if (!result.entry) {
          setErrorMessage(result.error ?? "Không tìm thấy từ này!");
          setNeedsApiKey(Boolean(result.missingApiKey));
          playUiTone("wrong", soundEnabled);
          return;
        }
        onSelectWordEntry(result.entry, true);
        setQuery("");
        if (
          result.entry.matchType === "corrected" &&
          result.entry.word.toLowerCase() !== target.trim().toLowerCase()
        ) {
          setErrorMessage(
            `Cáo Sao không thấy từ "${target.trim()}" nên đoán em muốn tra "${result.entry.word}". Nếu không phải, em kiểm tra lại chính tả nhé!`
          );
        }
        if (result.offlineLite) {
          setErrorMessage(
            result.entry.isLite
              ? "Cáo Sao AI chưa trả lời được (kiểm tra mạng hoặc API Key). Em vẫn học được bản ngắn gọn của từ này nhé!"
              : "Cáo Sao AI chưa trả lời được nên em đang xem lời giải dành cho anh chị cấp 2. Lát nữa bấm \"Giải thích dễ hơn\" để thử lại nhé!"
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [customApiKey, isPrimary, learnerGrade, onPreviewEntry, onSelectWordEntry, soundEnabled]
  );

  const handleFormSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      void executeLookup(query);
    },
    [executeLookup, query]
  );

  const handleCheckSentence = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = studentSentence.trim();
      if (!trimmed) return;

      setIsCheckingSentence(true);
      setSentenceError(null);
      setSentenceResult(null);

      try {
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mode: "sentence_check",
            targetWord: activeWord.word,
            sentence: trimmed,
            apiKey: customApiKey,
            grade: learnerGrade,
          }),
        });

        const data = (await res.json()) as {
          result?: SentenceCheckResult;
          error?: string;
          missingApiKey?: boolean;
        };

        if (!res.ok || !data.result) {
          setSentenceError(
            data.error ?? "Chưa thể chấm câu lúc này. Em thử lại sau giây lát nhé!"
          );
          if (data.missingApiKey) setNeedsApiKey(true);
          return;
        }

        setSentenceResult(data.result);
        if (data.result.score >= 7) {
          playUiTone("correct", soundEnabled);
          onEarnXp(
            25,
            `Đặt câu xuất sắc với từ "${activeWord.word}"`,
            "sentencesChecked",
            `sc:${activeWord.word.toLowerCase()}`
          );
        } else {
          playUiTone("xp", soundEnabled);
          onEarnXp(
            10,
            `Luyện đặt câu với từ "${activeWord.word}"`,
            "sentencesChecked",
            `sc:${activeWord.word.toLowerCase()}`
          );
        }
      } catch {
        setSentenceError("Kết nối mạng gián đoạn khi gửi câu tới Cáo Sao AI.");
      } finally {
        setIsCheckingSentence(false);
      }
    },
    [activeWord.word, customApiKey, learnerGrade, onEarnXp, soundEnabled, studentSentence]
  );

  return (
    <div className="space-y-6">
      {/* Hộp Tìm Kiếm Kho Báu AI */}
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="hidden sm:block">
            <StarFoxMascot mood={isLoading ? "thinking" : "happy"} size={76} />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              Kính Viễn Vọng Tra Từ AI (+10 XP mỗi từ mới)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Nhập từ tiếng Anh <strong>hoặc nghĩa tiếng Việt</strong> bất kỳ — Cáo Sao AI sẽ giải nghĩa dễ hiểu, đọc mẫu UK/US và bày mẹo nhớ cực nhanh!
            </p>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="relative mt-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <label htmlFor="dictionary-search-input" className="sr-only">
                Nhập từ tiếng Anh hoặc tiếng Việt cần tra cứu
              </label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-600 dark:text-sky-400" />
              <input
                id="dictionary-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isPrimary
                    ? "Ví dụ: cat, apple, hoặc gõ 'con mèo', 'quả táo'..."
                    : "Ví dụ: perseverance, curious, hoặc gõ 'bền bỉ', 'môi trường'..."
                }
                className="h-13 w-full rounded-2xl border-2 border-sky-200 bg-sky-50/50 pl-12 pr-4 text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="clay-btn-primary inline-flex h-13 items-center justify-center gap-2 px-6 text-base disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Cáo Sao đang tra...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 text-amber-300" />
                  <span>Tra Từ Ngay</span>
                </>
              )}
            </button>
          </div>

          {/* Gợi ý tức thì khi đang gõ */}
          {matchingSuggestions.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl border border-sky-200 bg-white p-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Gợi ý nhanh:
              </span>
              {matchingSuggestions.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => {
                    if (item.isLite || needsKidVersion(item, learnerGrade)) {
                      void executeLookup(item.word);
                    } else {
                      onSelectWordEntry(item, true);
                    }
                    setQuery("");
                  }}
                  className="cursor-pointer rounded-xl bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900 transition hover:bg-amber-200 dark:bg-sky-900/60 dark:text-sky-200 dark:hover:bg-amber-500/30"
                >
                  {item.word} — {item.meaningVi}
                </button>
              ))}
            </div>
          ) : null}
        </form>

        {/* Từ khóa gợi ý khám phá */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Từ hay nên thử:
          </span>
          {suggestions.map(({ word: item, emoji }) => (
            <button
              key={item}
              type="button"
              onClick={() => void executeLookup(item)}
              className="cursor-pointer rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-bold text-sky-800 transition hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 dark:hover:border-amber-400"
            >
              {emoji ? <span className="mr-1" aria-hidden="true">{emoji}</span> : null}
              {item}
            </button>
          ))}
        </div>

        {errorMessage ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{errorMessage}</span>
            </div>
            {needsApiKey ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="clay-btn-gold inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
              >
                <KeyRound className="h-4 w-4" />
                <span>Nhập Gemini API Key</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Thẻ Chi Tiết Từ Vựng Đang Xem */}
      <article ref={wordCardRef} className="clay-card overflow-hidden p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-sky-100 pb-5 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-3xl font-extrabold tracking-tight text-sky-700 dark:text-sky-300 sm:text-4xl">
                {activeWord.emoji && <span className="mr-2" aria-hidden="true">{activeWord.emoji}</span>}
                {activeWord.word}
              </h3>
              <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-extrabold text-amber-950">
                CEFR {activeWord.cefr}
              </span>
              <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold italic text-sky-900 dark:bg-sky-900/60 dark:text-sky-200">
                {activeWord.partOfSpeech}
              </span>
              {activeWord.usageNote ? (
                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-900 dark:bg-violet-900/60 dark:text-violet-200">
                  {activeWord.usageNote}
                </span>
              ) : null}
            </div>

            <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              {activeWord.meaningVi}
            </p>
            {activeWord.explanationVi ? (
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeWord.explanationVi}
              </p>
            ) : null}
          </div>

          {/* Nút Lưu vào Sổ Tay Kho Báu & Đánh dấu Từ Khó */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSaveWord(activeWord)}
              className={
                savedRecord
                  ? "clay-btn-gold inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
                  : "clay-btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
              }
            >
              {savedRecord ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  <span>Đã lưu Sổ Tay</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4 text-sky-600" />
                  <span>Lưu vào Sổ Tay</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleHardWord(activeWord)}
              className={`clay-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm ${
                savedRecord?.isHard
                  ? "border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                  : "text-slate-700 dark:text-slate-200"
              }`}
              title="Đánh dấu từ khó để ưu tiên nhắc ôn tập"
            >
              <Flame
                className={`h-4 w-4 ${
                  savedRecord?.isHard ? "fill-rose-500 text-rose-500" : "text-slate-400"
                }`}
              />
              <span>Từ khó</span>
            </button>
          </div>
        </div>

        {isLoading || aiPending ? (
          <div
            role="status"
            className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/80 p-4 dark:border-amber-700 dark:bg-amber-950/30"
          >
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-amber-600" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {isPrimary
                ? "Cáo Sao đang viết lời giải thật dễ hiểu cho em... Em đọc nghĩa bên dưới trước nhé!"
                : "Cáo Sao AI đang bổ sung giải thích, từ đồng nghĩa và mẹo nhớ... Em xem trước phần bên dưới nhé!"}
            </p>
          </div>
        ) : activeWord.isLite || needsKidVersion(activeWord, learnerGrade) ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/80 p-4 dark:border-sky-700 dark:bg-sky-950/30">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {activeWord.isLite
                ? "Từ này đang ở dạng ngắn gọn. Nhờ Cáo Sao AI bổ sung giải thích, từ đồng nghĩa, họ từ và mẹo nhớ nhé!"
                : "Lời giải này viết cho anh chị cấp 2. Nhờ Cáo Sao giải thích lại thật dễ hiểu cho em nhé!"}
            </p>
            <button
              type="button"
              onClick={() => void executeLookup(activeWord.word)}
              className="clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              <span>{activeWord.isLite ? "Học sâu với AI" : "Giải thích dễ hơn"}</span>
            </button>
          </div>
        ) : null}

        {activeWord.mnemonicVi ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-amber-300/80 bg-amber-50/90 p-4 dark:border-amber-500/40 dark:bg-amber-950/25">
          <Lightbulb className="mt-0.5 h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Bí Kíp Nhớ Nhanh Của Cáo Sao
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
              {activeWord.mnemonicVi}
            </p>
          </div>
        </div>

        ) : null}

        {/* Khu vực Luyện Nghe & Chấm Điểm Phát Âm */}
        <div className="mt-5">
          <PronunciationPractice
            word={activeWord.word}
            ipaUk={activeWord.ipaUk}
            ipaUs={activeWord.ipaUs}
            soundEnabled={soundEnabled}
            onEarnXp={onEarnXp}
          />
        </div>

        {/* Câu Ví Dụ Song Ngữ */}
        <div className="mt-6">
          <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
            Ví Dụ Thực Tế Gần Gũi
          </h4>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {activeWord.examples.map((ex, index) => (
              <div
                key={index}
                className="rounded-2xl border border-sky-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {ex.en}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglishText(ex.en, "en-US", 0.9)}
                    aria-label="Nghe câu ví dụ"
                    className="cursor-pointer rounded-lg p-1.5 text-sky-600 hover:bg-sky-100 dark:text-sky-400 dark:hover:bg-slate-700"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {ex.vi}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Họ Từ, Đồng Nghĩa & Trái Nghĩa */}
        {activeWord.isLite ? null : (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-slate-700">
            <p className="text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
              Từ đồng nghĩa (Synonyms)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeWord.synonyms.length > 0 ? (
                activeWord.synonyms.map((syn) => (
                  <button
                    key={syn}
                    type="button"
                    onClick={() => void executeLookup(syn)}
                    className="cursor-pointer rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-200"
                  >
                    {syn}
                  </button>
                ))
              ) : (
                <span className="text-xs text-slate-400">Đang cập nhật</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-slate-700">
            <p className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-300">
              Từ trái nghĩa (Antonyms)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeWord.antonyms.length > 0 ? (
                activeWord.antonyms.map((ant) => (
                  <button
                    key={ant}
                    type="button"
                    onClick={() => void executeLookup(ant)}
                    className="cursor-pointer rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-900 hover:bg-rose-200 dark:bg-rose-900/40 dark:text-rose-200"
                  >
                    {ant}
                  </button>
                ))
              ) : (
                <span className="text-xs text-slate-400">Không phổ biến</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-slate-700">
            <p className="text-xs font-extrabold uppercase text-amber-700 dark:text-amber-300">
              Gia đình từ (Word Family)
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {activeWord.wordFamily.length > 0 ? (
                activeWord.wordFamily.map((wf) => (
                  <span
                    key={wf}
                    className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950 dark:bg-amber-900/40 dark:text-amber-200"
                  >
                    {wf}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">Từ gốc cơ bản</span>
              )}
            </div>
          </div>
        </div>

        )}

        {/* Luyện Đặt Câu Với Từ Vừa Tra (AI Chấm Câu) */}
        <div className="mt-6 rounded-2xl border-2 border-indigo-200 bg-indigo-50/60 p-4 sm:p-5 dark:border-indigo-800/60 dark:bg-indigo-950/25">
          <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
            Thử Thách Đặt Câu Cùng Cáo Sao AI (+25 XP)
          </h4>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            Hãy tự viết 1 câu tiếng Anh có dùng từ{" "}
            <strong className="text-indigo-700 dark:text-indigo-300">
              “{activeWord.word}”
            </strong>{" "}
            — AI sẽ chấm điểm và sửa ngữ pháp chi tiết cho em!
          </p>

          <form onSubmit={handleCheckSentence} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <label htmlFor="student-sentence-input" className="sr-only">
              Viết câu tiếng Anh của bạn với từ {activeWord.word}
            </label>
            <input
              id="student-sentence-input"
              type="text"
              value={studentSentence}
              onChange={(e) => setStudentSentence(e.target.value)}
              placeholder={`Viết câu có chứa từ "${activeWord.word}"...`}
              className="h-11 flex-1 rounded-xl border-2 border-indigo-200 bg-white px-4 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={isCheckingSentence || !studentSentence.trim()}
              className="clay-btn-primary inline-flex h-11 items-center justify-center gap-1.5 px-5 text-sm disabled:opacity-60"
            >
              {isCheckingSentence ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang chấm...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Chấm Câu AI</span>
                </>
              )}
            </button>
          </form>

          {sentenceError ? (
            <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {sentenceError}
            </p>
          ) : null}

          {sentenceResult ? (
            <div className="mt-4 space-y-2 rounded-xl border border-indigo-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      sentenceResult.score >= 7
                        ? "text-emerald-500"
                        : "text-amber-500"
                    }`}
                  />
                  <span>Điểm câu của em: {sentenceResult.score}/10</span>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                  {sentenceResult.score >= 7 ? "Xuất sắc!" : "Cố lên!"}
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200">
                {sentenceResult.feedbackVi}
              </p>

              <div className="rounded-lg bg-emerald-50 p-2.5 text-xs dark:bg-emerald-950/40">
                <span className="font-extrabold text-emerald-800 dark:text-emerald-300">
                  Câu chuẩn gợi ý:{" "}
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {sentenceResult.correctedSentence}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong>Mẹo ngữ pháp:</strong> {sentenceResult.grammarTipVi}
              </p>
              <p className="text-xs text-sky-700 dark:text-sky-300">
                <strong>Cách diễn đạt nâng cấp:</strong>{" "}
                {sentenceResult.betterAlternative}
              </p>
            </div>
          ) : null}
        </div>
      </article>
    </div>
  );
};
