"use client";

import React, { useState, useEffect } from "react";
import {
  Flame,
  Trash2,
  Volume2,
  BookOpen,
  Award,
  Copy,
  Check,
  Upload,
  KeyRound,
  UserCheck,
} from "lucide-react";
import type {
  LearnerProgress,
  LevelRankInfo,
  SavedWordItem,
  WordEntry,
} from "@/types/app";
import { BADGE_DEFINITIONS } from "@/features/progression/xpEngine";
import { speakEnglishText } from "@/lib/sound";

interface PersonalNotebookPanelProps {
  progress: LearnerProgress;
  levelInfo: LevelRankInfo;
  savedWords: SavedWordItem[];
  customApiKey: string;
  onSaveCustomApiKey: (key: string) => void;
  onUpdateExplorerName: (name: string) => void;
  onOpenWordInDictionary: (entry: WordEntry) => void;
  onToggleHardWord: (entry: WordEntry) => void;
  onRemoveSavedWord: (word: string) => void;
  onExportBackup: () => string;
  onImportBackup: (code: string) => void;
}

export const PersonalNotebookPanel: React.FC<PersonalNotebookPanelProps> = ({
  progress,
  levelInfo,
  savedWords,
  customApiKey,
  onSaveCustomApiKey,
  onUpdateExplorerName,
  onOpenWordInDictionary,
  onToggleHardWord,
  onRemoveSavedWord,
  onExportBackup,
  onImportBackup,
}) => {
  const [filterMode, setFilterMode] = useState<"all" | "hard">("all");
  const [nameInput, setNameInput] = useState(progress.explorerName);
  const [keyInput, setKeyInput] = useState(customApiKey);

  useEffect(() => {
    setNameInput(progress.explorerName);
  }, [progress.explorerName]);

  useEffect(() => {
    setKeyInput(customApiKey);
  }, [customApiKey]);
  const [backupCodeOutput, setBackupCodeOutput] = useState("");
  const [restoreInput, setRestoreInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const filteredWords =
    filterMode === "hard"
      ? savedWords.filter((w) => w.isHard)
      : savedWords;

  const handleGenerateBackup = () => {
    const code = onExportBackup();
    setBackupCodeOutput(code);
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRestore = () => {
    try {
      onImportBackup(restoreInput);
      setRestoreInput("");
      setStatusMessage("Đã khôi phục thành công toàn bộ Level, XP và Sổ Tay Kho Báu!");
    } catch {
      setStatusMessage("Mã Kho Báu chưa đúng định dạng, bạn kiểm tra lại nhé!");
    }
  };

  return (
    <div className="space-y-6">
      {/* Hồ sơ Nhà Thám Hiểm 100 Level & Huy Hiệu */}
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-extrabold text-amber-950">
              Level {levelInfo.level} / 100 · {levelInfo.titleVi}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              Hồ Sơ Thủy Thủ: {progress.explorerName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Tổng tích lũy: <strong>{progress.xp} XP</strong> · Chuỗi ngày học:{" "}
              <strong>{progress.streakDays} ngày</strong> · Đã tra:{" "}
              <strong>{progress.wordsLookedUp} từ</strong>
            </p>
          </div>

          <div className="w-full sm:w-64">
            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>Tiến độ lên Lv.{Math.min(100, levelInfo.level + 1)}</span>
              <span>
                {levelInfo.level >= 100
                  ? "Đạt đỉnh Lv.100!"
                  : `${levelInfo.currentLevelXp}/${levelInfo.xpNeededForNext} XP`}
              </span>
            </div>
            <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-sky-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-sky-500 transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Bộ sưu tập Huy Hiệu */}
        <div className="mt-5">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            Bộ Sưu Tập Huy Hiệu Hải Trình ({progress.unlockedBadges.length}/
            {BADGE_DEFINITIONS.length})
          </h3>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
            {BADGE_DEFINITIONS.map((b) => {
              const unlocked = progress.unlockedBadges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`flex items-start gap-2.5 rounded-2xl border p-3 ${
                    unlocked
                      ? "border-amber-300 bg-amber-50/90 dark:border-amber-500/40 dark:bg-amber-950/30"
                      : "border-slate-200 bg-slate-50/60 opacity-55 dark:border-slate-800 dark:bg-slate-900/40"
                  }`}
                >
                  <Award
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      unlocked ? "text-amber-500" : "text-slate-400"
                    }`}
                  />
                  <div>
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                      {b.nameVi}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      {b.descriptionVi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sổ Tay Từ Vựng Cá Nhân */}
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Sổ Tay Từ Vựng Cá Nhân ({savedWords.length} từ)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Lưu giữ những từ yêu thích và từ khó nhớ để ôn luyện bất cứ lúc nào.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={
                filterMode === "all"
                  ? "clay-btn-primary px-3.5 py-2 text-xs"
                  : "clay-btn-ghost px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200"
              }
            >
              Tất cả ({savedWords.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("hard")}
              className={
                filterMode === "hard"
                  ? "clay-btn-gold px-3.5 py-2 text-xs"
                  : "clay-btn-ghost px-3.5 py-2 text-xs text-slate-700 dark:text-slate-200"
              }
            >
              Từ khó ({savedWords.filter((w) => w.isHard).length})
            </button>
          </div>
        </div>

        {filteredWords.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-sky-200 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Chưa có từ nào trong danh sách này. Hãy bấm <strong>“Lưu vào Sổ Tay”</strong> khi tra từ hoặc lật thẻ Flashcard nhé!
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWords.map((item) => (
              <div
                key={item.entry.word}
                className="flex flex-col justify-between rounded-2xl border border-sky-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-extrabold text-sky-700 dark:text-sky-300">
                      {item.entry.word}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglishText(item.entry.word, "en-US", 0.9)
                        }
                        aria-label="Nghe phát âm"
                        className="cursor-pointer rounded-lg p-1 text-sky-600 hover:bg-sky-100 dark:text-sky-400"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleHardWord(item.entry)}
                        aria-label="Đánh dấu từ khó"
                        className="cursor-pointer rounded-lg p-1 hover:bg-rose-50 dark:hover:bg-slate-700"
                      >
                        <Flame
                          className={`h-4 w-4 ${
                            item.isHard
                              ? "fill-rose-500 text-rose-500"
                              : "text-slate-400"
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSavedWord(item.entry.word)}
                        aria-label="Xóa khỏi sổ tay"
                        className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.entry.meaningVi}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Bậc nhớ SRS: {item.srsStage}/5 · Đã ôn {item.reviewCount} lần
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenWordInDictionary(item.entry)}
                  className="clay-btn-ghost mt-3 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs text-sky-700 dark:text-sky-300"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Mở thẻ chi tiết</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cài Đặt Thủy Thủ, API Key Dự Phòng & Sao Lưu Mã Kho Báu */}
      <div className="clay-card grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Cài Đặt Cá Nhân & Gemini API Key
          </h3>

          <div>
            <label
              htmlFor="explorer-name-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              Biệt danh Nhà Thám Hiểm
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="explorer-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={32}
                className="h-10 flex-1 rounded-xl border border-sky-200 bg-white px-3 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => {
                  onUpdateExplorerName(nameInput.trim() || "Nhà Thám Hiểm Nhí");
                  setStatusMessage("Đã lưu biệt danh mới!");
                }}
                className="clay-btn-primary inline-flex items-center gap-1.5 px-3.5 text-xs"
              >
                <UserCheck className="h-4 w-4" />
                <span>Lưu tên</span>
              </button>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveCustomApiKey(keyInput);
              setStatusMessage(
                keyInput.trim()
                  ? "Đã làm sạch và lưu Gemini API Key cá nhân trên trình duyệt!"
                  : "Đã xóa khóa cá nhân, ứng dụng sẽ dùng GEMINI_API_KEY của Server Vercel."
              );
            }}
          >
            <label
              htmlFor="custom-gemini-key-input"
              className="block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              Gemini API Key cá nhân (Nhập tại đây nếu chưa cấu hình biến môi trường trên Vercel)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="custom-gemini-key-input"
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy... (chỉ lưu riêng trên trình duyệt này)"
                className="h-10 flex-1 rounded-xl border border-sky-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="clay-btn-gold inline-flex items-center gap-1.5 px-3.5 text-xs"
              >
                <KeyRound className="h-4 w-4" />
                <span>Lưu Key</span>
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Sao Lưu & Khôi Phục Mã Kho Báu
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Vì ứng dụng không bắt đăng ký tài khoản, em có thể tạo Mã Kho Báu để mang toàn bộ Level, XP và Sổ Tay sang máy tính hoặc điện thoại khác!
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerateBackup}
              className="clay-btn-ghost inline-flex items-center gap-1.5 px-4 py-2 text-xs text-slate-800 dark:text-slate-100"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span>Đã sao chép Mã Kho Báu!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-sky-600" />
                  <span>Tạo & Sao chép Mã Kho Báu</span>
                </>
              )}
            </button>
          </div>

          {backupCodeOutput ? (
            <textarea
              readOnly
              rows={2}
              value={backupCodeOutput}
              aria-label="Mã sao lưu kho báu của bạn"
              className="w-full rounded-xl border border-sky-200 bg-slate-50 p-2 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            />
          ) : null}

          <div className="flex gap-2">
            <label htmlFor="restore-backup-input" className="sr-only">
              Dán mã sao lưu kho báu để khôi phục
            </label>
            <input
              id="restore-backup-input"
              type="text"
              value={restoreInput}
              onChange={(e) => setRestoreInput(e.target.value)}
              placeholder="Dán mã EDICT1-... vào đây để khôi phục"
              className="h-10 flex-1 rounded-xl border border-sky-200 bg-white px-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="button"
              disabled={!restoreInput.trim()}
              onClick={handleRestore}
              className="clay-btn-primary inline-flex items-center gap-1.5 px-3.5 text-xs disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>Khôi phục</span>
            </button>
          </div>
        </div>

        {statusMessage ? (
          <p className="sm:col-span-2 rounded-xl bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-950 dark:bg-emerald-900/50 dark:text-emerald-200">
            {statusMessage}
          </p>
        ) : null}
      </div>
    </div>
  );
};
