"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import { Volume2 } from "lucide-react";
import { STORIES, STORY_XP, type Story, type StoryChoice } from "@/data/stories";
import { playMilestoneFanfare, playUiTone, speakEnglishText } from "@/lib/sound";
import { emitMood } from "@/lib/pets";

/** "Cáo Sao và những lựa chọn": truyện chọn lối, không bao giờ thua */
export const StoryPath: React.FC<{
  storiesBest: string[];
  soundEnabled: boolean;
  onBestEnding: (storyId: string, xp: number) => void;
}> = ({ storiesBest, soundEnabled, onBestEnding }) => {
  const [story, setStory] = useState<Story | null>(null);

  if (!story) {
    return (
      <div className="clay-card p-5 sm:p-6">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">🦊 Cáo Sao và những lựa chọn</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Đọc truyện tiếng Anh và giúp Cáo Sao chọn cách cư xử. Không có đáp án &quot;thua&quot; — nhưng chọn tử tế ở mọi bước sẽ mở
          được <strong>Kết thúc vàng 🌟</strong> (+{STORY_XP} XP lần đầu).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STORIES.map((s) => {
            const done = storiesBest.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStory(s)}
                className="flex items-center gap-3 rounded-3xl border-2 border-slate-200 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-orange-300 dark:border-slate-700 dark:bg-slate-900"
              >
                <span className="text-4xl" aria-hidden="true">{s.emoji}</span>
                <span className="min-w-0">
                  <span className="block font-extrabold text-slate-900 dark:text-white">{s.titleVi}</span>
                  <span className="block text-xs font-bold text-sky-700 dark:text-sky-300">{s.titleEn}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {done ? "🌟 Đã mở Kết thúc vàng" : `Bài học: ${s.valueVi}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <StoryPlayer
      key={story.id}
      story={story}
      alreadyBest={storiesBest.includes(story.id)}
      soundEnabled={soundEnabled}
      onBack={() => setStory(null)}
      onBestEnding={onBestEnding}
    />
  );
};

const StoryPlayer: React.FC<{
  story: Story;
  alreadyBest: boolean;
  soundEnabled: boolean;
  onBack: () => void;
  onBestEnding: (storyId: string, xp: number) => void;
}> = ({ story, alreadyBest, soundEnabled, onBack, onBestEnding }) => {
  const [nodeId, setNodeId] = useState(story.start);
  const [kindCount, setKindCount] = useState(0);
  const [steps, setSteps] = useState(0);
  const [reply, setReply] = useState<{ text: string; kind: boolean } | null>(null);
  const [showVi, setShowVi] = useState(true);
  const [rewarded, setRewarded] = useState(false);
  const [earnedNow, setEarnedNow] = useState(false);
  const node = story.nodes[nodeId];
  const ended = nodeId === "end";
  const golden = ended && kindCount === steps;

  const choose = (c: StoryChoice) => {
    const nextKind = kindCount + (c.kind ? 1 : 0);
    setKindCount(nextKind);
    setSteps(steps + 1);
    setReply({ text: c.replyVi, kind: c.kind });
    playUiTone(c.kind ? "correct" : "flip", soundEnabled);
    if (!c.kind) emitMood("wrong");
    setNodeId(c.next);
    if (c.next === "end" && nextKind === steps + 1) {
      playMilestoneFanfare(soundEnabled);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      }
      if (!alreadyBest && !rewarded) {
        setRewarded(true);
        setEarnedNow(true);
        onBestEnding(story.id, STORY_XP);
      }
    }
  };

  const restart = () => {
    setNodeId(story.start);
    setKindCount(0);
    setSteps(0);
    setReply(null);
    setEarnedNow(false);
  };

  const text = ended ? (golden ? story.best : story.ok) : { en: node.en, vi: node.vi };

  return (
    <div className="clay-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="clay-btn-ghost px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200">
          ← Chọn truyện khác
        </button>
        <label className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={showVi} onChange={(e) => setShowVi(e.target.checked)} />
          Hiện tiếng Việt
        </label>
      </div>
      <h2 className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">
        {story.emoji} {story.titleEn}
      </h2>
      <p className="text-xs font-bold text-slate-500">{story.titleVi}</p>

      {reply ? (
        <p className={`mt-3 rounded-2xl px-3 py-2 text-sm font-bold ${reply.kind ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          🦊 {reply.text}
        </p>
      ) : null}

      <div className={`mt-3 rounded-3xl p-4 ${ended ? (golden ? "bg-gradient-to-br from-amber-100 to-yellow-50" : "bg-sky-50") : "bg-orange-50"} dark:bg-slate-800`}>
        <p className="text-4xl" aria-hidden="true">{ended ? (golden ? "🌟" : "🌈") : node.emoji}</p>
        {ended ? (
          <p className="mt-1 text-sm font-extrabold uppercase tracking-wide text-amber-700">
            {golden ? "Kết thúc vàng!" : "Kết thúc: Cáo Sao học được điều hay"}
          </p>
        ) : null}
        <p className="mt-2 flex items-start gap-2 text-lg font-bold leading-relaxed text-slate-900 dark:text-white">
          <span className="flex-1">{text.en}</span>
          <button type="button" aria-label="Nghe đoạn này" onClick={() => speakEnglishText(text.en, "en-US", 0.85)} className="rounded-lg p-1 text-sky-600 hover:bg-sky-100">
            <Volume2 className="h-5 w-5" />
          </button>
        </p>
        {showVi ? <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{text.vi}</p> : null}
      </div>

      {!ended && node.choices ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {node.choices.map((c) => (
            <button
              key={c.en}
              type="button"
              onClick={() => choose(c)}
              className="rounded-2xl border-2 border-slate-200 bg-white p-3 text-left hover:border-orange-300 dark:border-slate-700 dark:bg-slate-900"
            >
              <span className="block font-extrabold text-slate-900 dark:text-white">{c.en}</span>
              {showVi ? <span className="block text-xs text-slate-500">{c.vi}</span> : null}
            </button>
          ))}
        </div>
      ) : null}

      {ended ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            {golden
              ? earnedNow
                ? `Em đã chọn tử tế ở mọi bước! +${STORY_XP} XP`
                : "Em đã chọn tử tế ở mọi bước. Tuyệt vời!"
              : `Em chọn tử tế ${kindCount}/${steps} lần. Thử lại để tìm Kết thúc vàng nhé!`}
          </p>
          <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">📝 Từ mới trong truyện</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {story.words.map(([en, vi]) => (
                <button
                  key={en}
                  type="button"
                  onClick={() => speakEnglishText(en, "en-US", 0.85)}
                  className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200"
                >
                  {en} · <span className="text-slate-500">{vi}</span>
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={restart} className="clay-btn-primary px-4 py-2 text-sm">
            Đọc lại từ đầu
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default StoryPath;
