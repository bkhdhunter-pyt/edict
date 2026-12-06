"use client";

import React, { useState, useCallback } from "react";
import { Mic, MicOff, Volume2, Star, Sparkles } from "lucide-react";
import { speakEnglishText, playUiTone } from "@/lib/sound";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  length: number;
}

interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
    length: number;
  };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function normalizeSpeech(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function computeSimilarityScore(target: string, spoken: string): number {
  const a = normalizeSpeech(target);
  const b = normalizeSpeech(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0)
  );

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  const distance = dp[a.length][b.length];
  const maxLen = Math.max(a.length, b.length);
  return Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100));
}

interface PronunciationPracticeProps {
  word: string;
  ipaUk: string;
  ipaUs: string;
  soundEnabled: boolean;
  onEarnXp: (
    amount: number,
    reason: string,
    statKey?: undefined,
    activityKey?: string
  ) => void;
}

export const PronunciationPractice: React.FC<PronunciationPracticeProps> = ({
  word,
  ipaUk,
  ipaUs,
  soundEnabled,
  onEarnXp,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [unsupportedMsg, setUnsupportedMsg] = useState<string | null>(null);
  const [rewardedForWord, setRewardedForWord] = useState<string>("");

  const handleStartRecording = useCallback(() => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setUnsupportedMsg(
        "Trình duyệt hiện tại chưa hỗ trợ chấm phát âm qua Micro (bạn hãy dùng Chrome hoặc Edge nhé!)."
      );
      return;
    }

    setUnsupportedMsg(null);
    setSpokenText(null);
    setAccuracy(null);

    const recognition = new SpeechRec();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      const score = computeSimilarityScore(word, transcript);
      setSpokenText(transcript);
      setAccuracy(score);
      setIsListening(false);

      if (score >= 75) {
        playUiTone("correct", soundEnabled);
        if (rewardedForWord !== word.toLowerCase()) {
          setRewardedForWord(word.toLowerCase());
          onEarnXp(15, `Phát âm chuẩn từ "${word}"`, undefined, `pr:${word.toLowerCase()}`);
        }
      } else {
        playUiTone("flip", soundEnabled);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setUnsupportedMsg(
        "Không nghe rõ giọng đọc hoặc chưa cấp quyền Micro. Em hãy bấm thử lại nhé!"
      );
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }, [word, soundEnabled, rewardedForWord, onEarnXp]);

  const stars =
    accuracy === null
      ? 0
      : accuracy >= 92
      ? 5
      : accuracy >= 80
      ? 4
      : accuracy >= 65
      ? 3
      : accuracy >= 45
      ? 2
      : 1;

  return (
    <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-4 dark:border-sky-800/70 dark:bg-slate-900/60">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
            Phòng Luyện Nghe & Chấm Phát Âm
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Nghe giọng chuẩn Anh–Anh / Anh–Mỹ rồi bấm Micro đọc to để nhận tới +15 XP!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => speakEnglishText(word, "en-GB", 0.88)}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
          >
            <Volume2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>UK {ipaUk}</span>
          </button>

          <button
            type="button"
            onClick={() => speakEnglishText(word, "en-US", 0.88)}
            className="clay-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
          >
            <Volume2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>US {ipaUs}</span>
          </button>

          <button
            type="button"
            onClick={handleStartRecording}
            disabled={isListening}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs ${
              isListening
                ? "clay-btn-gold animate-pulse"
                : "clay-btn-primary"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-4 w-4" />
                <span>Đang lắng nghe...</span>
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                <span>Đọc thử chấm sao</span>
              </>
            )}
          </button>
        </div>
      </div>

      {unsupportedMsg ? (
        <p className="mt-3 rounded-xl bg-amber-100/90 px-3 py-2 text-xs font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
          {unsupportedMsg}
        </p>
      ) : null}

      {accuracy !== null ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Máy nghe được:{" "}
              <span className="text-sky-600 dark:text-sky-300">
                “{spokenText}”
              </span>{" "}
              ({accuracy}% khớp)
            </p>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {accuracy >= 85
                ? "Xuất sắc! Giọng phát âm của em rất rõ ràng và tự nhiên!"
                : accuracy >= 65
                ? "Khá tốt rồi! Em nghe lại âm cuối và đọc chậm rãi thêm 1 lần nữa nhé!"
                : "Cố lên nào! Hãy bấm nghe mẫu US/UK rồi đọc to, rõ từng âm tiết nhé!"}
            </p>
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((idx) => (
              <Star
                key={idx}
                className={`h-5 w-5 ${
                  idx <= stars
                    ? "fill-amber-400 text-amber-500"
                    : "text-slate-300 dark:text-slate-600"
                }`}
              />
            ))}
            {accuracy >= 75 ? (
              <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900 dark:bg-amber-400/20 dark:text-amber-200">
                <Sparkles className="h-3 w-3" />
                Chuẩn rồi!
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
