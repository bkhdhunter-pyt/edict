"use client";

import React, { useCallback, useEffect } from "react";
import {
  Sparkles,
  Volume2,
  RefreshCw,
  X,
  Compass,
  BookOpenCheck,
} from "lucide-react";
import type { EncouragementQuote } from "@/types/app";
import { speakEnglishText } from "@/lib/sound";
import StarFoxMascot from "@/components/StarFoxMascot";
import { quoteNumberLabel } from "@/data/encouragements";

interface ClickableQuoteTextProps {
  text: string;
  onSelectWord: (word: string) => void;
}

const ClickableQuoteText: React.FC<ClickableQuoteTextProps> = ({
  text,
  onSelectWord,
}) => {
  const tokens = text.split(/(\s+)/);

  return (
    <span>
      {tokens.map((token, idx) => {
        const cleanWord = token.replace(/^[^a-zA-Z']+|[^a-zA-Z']+$/g, "");
        if (!cleanWord || cleanWord.length < 2) {
          return <span key={idx}>{token}</span>;
        }
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectWord(cleanWord.toLowerCase())}
            title={`Bấm để tra nhanh từ "${cleanWord}"`}
            className="cursor-pointer rounded-md px-0.5 transition-colors duration-150 hover:bg-amber-200/80 hover:text-sky-900 dark:hover:bg-amber-400/30 dark:hover:text-amber-200 underline decoration-amber-400/60 decoration-dotted underline-offset-4"
          >
            {token}
          </button>
        );
      })}
    </span>
  );
};

interface WelcomeInspirationModalProps {
  quote: EncouragementQuote;
  explorerName: string;
  level: number;
  /** Hồ sơ mới tinh (chưa có XP): chào làm quen thay vì "chào mừng trở lại" */
  isNewcomer?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onNextQuote: () => void;
  onSelectWord: (word: string) => void;
}

export const WelcomeInspirationModal: React.FC<WelcomeInspirationModalProps> = ({
  quote,
  explorerName,
  level,
  isNewcomer = false,
  isOpen,
  onClose,
  onNextQuote,
  onSelectWord,
}) => {
  const handleSpeak = useCallback(() => {
    speakEnglishText(quote.english, "en-US", 0.9);
  }, [quote.english]);

  const handleWordClick = useCallback(
    (word: string) => {
      onClose();
      onSelectWord(word);
    },
    [onClose, onSelectWord]
  );

  // Đóng bằng phím Esc
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return <></>;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-quote-title"
    >
      <div className="clay-card relative w-full max-w-xl overflow-hidden p-6 sm:p-8">
        {/* Dải sao trang trí đầu thẻ */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-sky-400 via-amber-400 to-sky-500" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông điệp chào mừng"
          className="clay-btn-ghost absolute right-4 top-4 p-2 text-slate-600 dark:text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <StarFoxMascot mood="waving" size={92} />

          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
            <span>Thông Điệp Ánh Sao {quoteNumberLabel(quote)} · {quote.categoryLabelVi}</span>
          </div>

          <h2
            id="welcome-quote-title"
            className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl"
          >
            {isNewcomer
              ? `Chào ${explorerName}! Cáo Sao rất vui được làm bạn với em 🎉`
              : `Chào mừng ${explorerName} quay lại (Lv.${level})!`}
          </h2>

          <div className="mt-4 w-full rounded-2xl border-2 border-sky-200 bg-sky-50/80 p-4 text-left dark:border-sky-800/70 dark:bg-slate-900/70">
            <p className="text-lg font-bold leading-relaxed text-slate-900 dark:text-slate-100">
              “
              <ClickableQuoteText
                text={quote.english}
                onSelectWord={handleWordClick}
              />
              ”
            </p>
            {quote.author ? (
              <p className="mt-1.5 text-right text-sm font-bold text-sky-700 dark:text-sky-300">
                — {quote.author}
              </p>
            ) : null}
            <p className="mt-2.5 border-t border-sky-200/80 pt-2.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300">
              {quote.vietnamese}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-sky-700 dark:text-sky-300">
              <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
              <span>Mẹo nhỏ: Bấm vào bất kỳ từ tiếng Anh nào trong câu trên để tra nghĩa ngay!</span>
            </p>
          </div>

          <div className="mt-5 flex w-full flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSpeak}
              className="clay-btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
            >
              <Volume2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span>Nghe đọc câu nói</span>
            </button>

            <button
              type="button"
              onClick={onNextQuote}
              className="clay-btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
            >
              <RefreshCw className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Câu truyền lửa khác</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="clay-btn-gold inline-flex items-center gap-2 px-6 py-2.5 text-base"
            >
              <Compass className="h-5 w-5" />
              <span>Ra khơi học ngay!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface EncouragementBeaconCardProps {
  quote: EncouragementQuote;
  onNextQuote: () => void;
  onSelectWord: (word: string) => void;
}

export const EncouragementBeaconCard: React.FC<EncouragementBeaconCardProps> = ({
  quote,
  onNextQuote,
  onSelectWord,
}) => {
  const handleSpeak = useCallback(() => {
    speakEnglishText(quote.english, "en-US", 0.92);
  }, [quote.english]);

  return (
    <section
      aria-label="Hải đăng truyền cảm hứng mỗi ngày"
      className="clay-card relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-amber-50/70 p-5 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-400/20 dark:text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-300" />
              <span>Hải Đăng Truyền Lửa · {quoteNumberLabel(quote)}</span>
            </span>
            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800 dark:bg-sky-900/50 dark:text-sky-200">
              {quote.categoryLabelVi}
            </span>
          </div>

          <p className="mt-2.5 text-base font-bold leading-relaxed text-slate-900 dark:text-slate-100 sm:text-lg">
            “
            <ClickableQuoteText
              text={quote.english}
              onSelectWord={onSelectWord}
            />
            ”
            {quote.author ? (
              <span className="ml-2 text-sm font-bold text-sky-700 dark:text-sky-300">
                — {quote.author}
              </span>
            ) : null}
          </p>

          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {quote.vietnamese}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
          <button
            type="button"
            onClick={handleSpeak}
            title="Nghe phát âm câu truyền cảm hứng"
            aria-label="Nghe phát âm câu truyền cảm hứng"
            className="clay-btn-ghost inline-flex h-11 items-center gap-1.5 px-3.5 text-sm text-slate-700 dark:text-slate-200"
          >
            <Volume2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Nghe</span>
          </button>

          <button
            type="button"
            onClick={onNextQuote}
            title="Đổi câu truyền động lực khác"
            aria-label="Đổi câu truyền động lực khác"
            className="clay-btn-ghost inline-flex h-11 items-center gap-1.5 px-3.5 text-sm text-slate-700 dark:text-slate-200"
          >
            <RefreshCw className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>Đổi câu</span>
          </button>
        </div>
      </div>
    </section>
  );
};
