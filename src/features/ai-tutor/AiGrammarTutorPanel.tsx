"use client";

import React, { useState, useCallback } from "react";
import {
  Sparkles,
  Send,
  Loader2,
  Volume2,
  BookOpenCheck,
  KeyRound,
} from "lucide-react";
import type { GrammarChatReply } from "@/types/app";
import StarFoxMascot from "@/components/StarFoxMascot";
import { speakEnglishText, playUiTone } from "@/lib/sound";
import { isPrimaryGrade } from "@/lib/audience";

interface AiGrammarTutorPanelProps {
  customApiKey: string;
  onOpenSettings: () => void;
  soundEnabled: boolean;
  onEarnXp: (amount: number, reason: string, activityKey?: string) => void;
  /** Lớp của bé: câu hỏi gợi ý và lời giải đúng tầm tuổi */
  learnerGrade?: number;
}

/** Câu hỏi gợi ý cho bé tiểu học (lớp 3–5) */
const PRIMARY_GRAMMAR_TOPICS = [
  "Khi nào dùng 'a', khi nào dùng 'an'?",
  "'I am', 'you are', 'he is' khác nhau thế nào?",
  "Làm sao nói 'Tớ thích...' và 'Tớ không thích...' bằng tiếng Anh?",
  "Hỏi 'Bạn có thể ... không?' bằng 'Can you...?' thế nào?",
  "Khi nào thêm -s vào cuối từ chỉ đồ vật (cat → cats)?",
  "'This' và 'that' khác nhau thế nào?",
];

const PRESET_GRAMMAR_TOPICS = [
  "Phân biệt thì Hiện tại hoàn thành và Quá khứ đơn dễ hiểu nhất?",
  "Cách dùng Câu điều kiện loại 1 và loại 2 trong chương trình cấp 2?",
  "Mẹo chuyển câu chủ động sang Câu bị động (Passive Voice) không bao giờ sai?",
  "Khi nào dùng giới từ IN, ON, AT chỉ thời gian và nơi chốn?",
  "Quy tắc phát âm đuôi -ED và đuôi -S/-ES dễ thuộc lòng?",
  "Phân biệt tính từ đuôi -ING và đuôi -ED (interesting vs interested)?",
];

export const AiGrammarTutorPanel: React.FC<AiGrammarTutorPanelProps> = ({
  customApiKey,
  onOpenSettings,
  soundEnabled,
  onEarnXp,
  learnerGrade,
}) => {
  const isPrimary = isPrimaryGrade(learnerGrade);
  const presetTopics = isPrimary ? PRIMARY_GRAMMAR_TOPICS : PRESET_GRAMMAR_TOPICS;
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [reply, setReply] = useState<GrammarChatReply | null>(null);
  const [askedPrompt, setAskedPrompt] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsKey, setNeedsKey] = useState(false);

  const askTutor = useCallback(
    async (qText: string) => {
      const trimmed = qText.trim();
      if (!trimmed) return;

      setIsLoading(true);
      setErrorMsg(null);
      setNeedsKey(false);
      setAskedPrompt(trimmed);

      try {
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            mode: "grammar_qa",
            question: trimmed,
            apiKey: customApiKey,
            grade: learnerGrade,
          }),
        });

        const data = (await res.json()) as {
          reply?: GrammarChatReply;
          error?: string;
          missingApiKey?: boolean;
        };

        if (!res.ok || !data.reply) {
          setErrorMsg(
            data.error ?? "Chưa thể kết nối tới Gia Sư Cáo Sao lúc này."
          );
          setNeedsKey(Boolean(data.missingApiKey));
          return;
        }

        setReply(data.reply);
        setQuestion("");
        playUiTone("xp", soundEnabled);
        onEarnXp(
          15,
          "Khám phá chủ điểm ngữ pháp cùng Cáo Sao AI",
          `gr:${trimmed.toLowerCase().slice(0, 60)}`
        );
      } catch (err) {
        const detail = err instanceof Error ? err.message : "";
        setErrorMsg(
          `Không thể gửi yêu cầu tới máy chủ${detail ? ` (${detail})` : ""}. Bạn hãy tải lại trang (F5) rồi thử lại nhé!`
        );
      } finally {
        setIsLoading(false);
      }
    },
    [customApiKey, learnerGrade, onEarnXp, soundEnabled]
  );

  return (
    <div className="space-y-6">
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <StarFoxMascot mood={isLoading ? "thinking" : "waving"} size={84} />
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Khoang Hải Đồ Ngữ Pháp Cùng Gia Sư Cáo Sao AI
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Bất kỳ điểm ngữ pháp, cách chia động từ hay sự khác nhau giữa các từ tiếng Anh nào làm em bối rối — cứ hỏi Cáo Sao nhé (+15 XP)!
            </p>
          </div>
        </div>

        {/* Các chủ đề ngữ pháp trọng tâm THCS bấm 1 chạm */}
        <div className="mt-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            {isPrimary ? "Câu hỏi hay của các bạn nhỏ:" : "Chủ điểm ngữ pháp THCS hay gặp nhất:"}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {presetTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                disabled={isLoading}
                onClick={() => void askTutor(topic)}
                className="clay-btn-ghost px-3.5 py-2 text-left text-xs text-slate-800 dark:text-slate-100"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askTutor(question);
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="grammar-question-input" className="sr-only">
            Nhập câu hỏi ngữ pháp tiếng Anh của bạn
          </label>
          <input
            id="grammar-question-input"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              isPrimary
                ? "Ví dụ: 'He likes' hay 'He like' mới đúng?"
                : "Ví dụ: Khi nào dùng 'make', khi nào dùng 'do'? Hoặc cách dùng 'used to'..."
            }
            className="h-12 flex-1 rounded-2xl border-2 border-sky-200 bg-sky-50/50 px-4 text-sm font-semibold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="clay-btn-primary inline-flex h-12 items-center justify-center gap-2 px-6 text-sm disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang giải thích...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Hỏi Gia Sư AI</span>
              </>
            )}
          </button>
        </form>

        {errorMsg ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            <span>{errorMsg}</span>
            {needsKey ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="clay-btn-gold inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
              >
                <KeyRound className="h-4 w-4" />
                <span>Cấu hình Gemini API Key</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Bảng Bài Giảng Ngắn Gọn Của Cáo Sao */}
      {reply ? (
        <div className="clay-card space-y-4 p-6">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <BookOpenCheck className="h-4 w-4" />
            <span>Câu hỏi: {askedPrompt}</span>
          </div>

          <p className="whitespace-pre-line text-base leading-relaxed text-slate-800 dark:text-slate-100">
            {reply.answerVi}
          </p>

          {reply.formula ? (
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 dark:border-amber-500/40 dark:bg-amber-950/30">
              <p className="text-xs font-extrabold uppercase text-amber-800 dark:text-amber-300">
                Công Thức Đóng Khung Dễ Nhớ
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-white">
                {reply.formula}
              </p>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            {reply.examples.map((ex, i) => (
              <div
                key={i}
                className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 dark:border-slate-700 dark:bg-slate-800/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {ex.en}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakEnglishText(ex.en, "en-US", 0.9)}
                    aria-label="Nghe câu ví dụ ngữ pháp"
                    className="cursor-pointer rounded-lg p-1 text-sky-600 hover:bg-sky-100 dark:text-sky-400"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {ex.vi}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              <strong>Mẹo tránh bẫy bài thi:</strong> {reply.quickTipVi}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
};
