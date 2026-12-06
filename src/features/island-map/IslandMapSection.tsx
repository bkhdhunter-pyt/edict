"use client";

import React, { useRef, useState } from "react";
import { scrollToSectionSoon } from "@/lib/scroll";
import {
  GraduationCap,
  HeartHandshake,
  Cpu,
  Leaf,
  Trophy,
  Compass,
  Utensils,
  Rocket,
  Star,
  Layers,
  Gamepad2,
  BookOpen,
  Volume2,
} from "lucide-react";
import type { CefrLevel, IslandTopic, WordEntry } from "@/types/app";
import { ISLAND_TOPICS, SGK_UNITS, SGK_GRADES, findDeck } from "@/data/islands";
import { speakEnglishText } from "@/lib/sound";

interface IslandMapSectionProps {
  islandStars: Record<string, number>;
  onOpenWordInDictionary: (entry: WordEntry) => void;
  onStartIslandFlashcards: (islandId: string) => void;
  onStartIslandGame: (islandId: string) => void;
  /** Lớp của bé đang học: mở sẵn SGK đúng lớp */
  learnerGrade?: number;
}

const ICON_MAP = {
  GraduationCap,
  HeartHandshake,
  Cpu,
  Leaf,
  Trophy,
  Compass,
  Utensils,
  Rocket,
};

const COLOR_STYLES: Record<
  IslandTopic["themeColor"],
  { badge: string; ring: string; iconBg: string }
> = {
  sky: {
    badge: "bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-200",
    ring: "hover:border-sky-400",
    iconBg: "bg-sky-500 text-white",
  },
  amber: {
    badge: "bg-amber-100 text-amber-950 dark:bg-amber-900/50 dark:text-amber-200",
    ring: "hover:border-amber-400",
    iconBg: "bg-amber-500 text-white",
  },
  emerald: {
    badge:
      "bg-emerald-100 text-emerald-950 dark:bg-emerald-900/50 dark:text-emerald-200",
    ring: "hover:border-emerald-400",
    iconBg: "bg-emerald-500 text-white",
  },
  cyan: {
    badge: "bg-cyan-100 text-cyan-950 dark:bg-cyan-900/50 dark:text-cyan-200",
    ring: "hover:border-cyan-400",
    iconBg: "bg-cyan-600 text-white",
  },
  orange: {
    badge:
      "bg-orange-100 text-orange-950 dark:bg-orange-900/50 dark:text-orange-200",
    ring: "hover:border-orange-400",
    iconBg: "bg-orange-500 text-white",
  },
  rose: {
    badge: "bg-rose-100 text-rose-950 dark:bg-rose-900/50 dark:text-rose-200",
    ring: "hover:border-rose-400",
    iconBg: "bg-rose-500 text-white",
  },
  violet: {
    badge:
      "bg-violet-100 text-violet-950 dark:bg-violet-900/50 dark:text-violet-200",
    ring: "hover:border-violet-400",
    iconBg: "bg-violet-600 text-white",
  },
  indigo: {
    badge:
      "bg-indigo-100 text-indigo-950 dark:bg-indigo-900/50 dark:text-indigo-200",
    ring: "hover:border-indigo-400",
    iconBg: "bg-indigo-600 text-white",
  },
};

export const IslandMapSection: React.FC<IslandMapSectionProps> = ({
  islandStars,
  onOpenWordInDictionary,
  onStartIslandFlashcards,
  onStartIslandGame,
  learnerGrade,
}) => {
  const hasGrade = learnerGrade !== undefined && SGK_GRADES.includes(learnerGrade);
  const [cefrFilter, setCefrFilter] = useState<"ALL" | CefrLevel>("ALL");
  const [viewMode, setViewMode] = useState<"islands" | "sgk">(hasGrade ? "sgk" : "islands");
  const [sgkGrade, setSgkGrade] = useState<number>(hasGrade ? learnerGrade : 6);
  const [selectedIslandId, setSelectedIslandId] = useState<string>(
    ISLAND_TOPICS[0].id
  );

  const detailRef = useRef<HTMLDivElement>(null);
  /** Chọn bài/đảo rồi tự cuộn xuống phần từ vựng của bài đó */
  const pickIsland = (id: string) => {
    setSelectedIslandId(id);
    scrollToSectionSoon(() => detailRef.current);
  };

  const visibleIslands =
    cefrFilter === "ALL"
      ? ISLAND_TOPICS
      : ISLAND_TOPICS.filter((isl) => isl.cefr === cefrFilter);

  const currentIsland = findDeck(selectedIslandId);
  const gradeUnits = SGK_UNITS.filter((u) => u.grade === sgkGrade);

  return (
    <div className="space-y-6">
      {/* Chuyển chế độ: Đảo chủ đề / Theo SGK */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setViewMode("islands")}
          className={
            viewMode === "islands"
              ? "clay-btn-primary px-5 py-2.5 text-sm"
              : "clay-btn-ghost px-5 py-2.5 text-sm text-slate-700 dark:text-slate-200"
          }
        >
          🏝️ Đảo chủ đề
        </button>
        <button
          type="button"
          onClick={() => {
            setViewMode("sgk");
            const first = SGK_UNITS.find((u) => u.grade === sgkGrade);
            if (first) setSelectedIslandId(first.id);
          }}
          className={
            viewMode === "sgk"
              ? "clay-btn-primary px-5 py-2.5 text-sm"
              : "clay-btn-ghost px-5 py-2.5 text-sm text-slate-700 dark:text-slate-200"
          }
        >
          📘 Học theo SGK Global Success
        </button>
      </div>

      {viewMode === "sgk" ? (
        <div className="clay-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Từ Vựng Theo Bài Học Trên Lớp
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Chọn lớp và Unit đang học ở trường để ôn từ trọng tâm, lật thẻ và chơi game ngay!
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {SGK_GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setSgkGrade(g);
                    const first = SGK_UNITS.find((u) => u.grade === g);
                    if (first) setSelectedIslandId(first.id);
                  }}
                  className={
                    sgkGrade === g
                      ? "clay-btn-gold px-4 py-2 text-xs"
                      : "clay-btn-ghost px-4 py-2 text-xs text-slate-700 dark:text-slate-200"
                  }
                >
                  Lớp {g}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {gradeUnits.map((unit) => {
              const stars = islandStars[unit.id] ?? 0;
              const isSelected = unit.id === currentIsland.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => pickIsland(unit.id)}
                  className={`clay-card cursor-pointer p-3.5 text-left ${
                    isSelected ? "ring-4 ring-amber-400/70 border-amber-400" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                      Unit {unit.unitNo}
                    </span>
                    <span className="flex">
                      {[1, 2, 3].map((st) => (
                        <Star
                          key={st}
                          className={`h-3.5 w-3.5 ${
                            st <= stars
                              ? "fill-amber-400 text-amber-500"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {unit.nameEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {unit.nameVi.split(": ")[1]} · {unit.words.length} từ
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
      <div className="clay-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Bản Đồ Quần Đảo Từ Vựng Ánh Sao
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Chọn hòn đảo chủ đề yêu thích theo cấp độ CEFR (A1 → B1) để khám phá từ mới, lật thẻ 3D và săn Sao Vàng!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "A1", "A2", "B1"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setCefrFilter(lvl)}
                className={
                  cefrFilter === lvl
                    ? "clay-btn-gold px-4 py-2 text-xs"
                    : "clay-btn-ghost px-4 py-2 text-xs text-slate-700 dark:text-slate-200"
                }
              >
                {lvl === "ALL" ? "Tất cả đảo" : `Cấp độ ${lvl}`}
              </button>
            ))}
          </div>
        </div>

        {/* Lưới các Hòn Đảo */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleIslands.map((island, idx) => {
            const IconComp = ICON_MAP[island.iconName];
            const style = COLOR_STYLES[island.themeColor];
            const stars = islandStars[island.id] ?? 0;
            const isSelected = island.id === currentIsland.id;

            return (
              <div
                key={island.id}
                onClick={() => pickIsland(island.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    pickIsland(island.id);
                  }
                }}
                className={`clay-card cursor-pointer p-4 text-left ${
                  style.ring
                } ${
                  isSelected
                    ? "ring-4 ring-amber-400/70 border-amber-400"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${style.iconBg}`}
                  >
                    <IconComp className="h-6 w-6" />
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= stars
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-300 dark:text-slate-600"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${style.badge}`}>
                    Đảo #{idx + 1} · {island.cefr}
                  </span>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {island.words.length} từ trọng tâm
                  </span>
                </div>

                <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
                  {island.nameVi}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {island.descriptionVi}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      )}

      {/* Chi tiết Kho Báu Từ Vựng Của Hòn Đảo Đang Chọn */}
      <div ref={detailRef} className="clay-card scroll-mt-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-sky-100 pb-4 dark:border-slate-800">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Đang Neo Đậu Tại
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {currentIsland.nameVi} ({currentIsland.cefr} · {currentIsland.words.length} từ)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onStartIslandFlashcards(currentIsland.id)}
              className="clay-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <Layers className="h-4 w-4" />
              <span>Lật Thẻ 3D</span>
            </button>

            <button
              type="button"
              onClick={() => onStartIslandGame(currentIsland.id)}
              className="clay-btn-gold inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <Gamepad2 className="h-4 w-4" />
              <span>Thử Thách Săn Sao</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {currentIsland.words.map((w) => (
            <div
              key={w.word}
              className="flex flex-col justify-between rounded-2xl border-2 border-sky-100 bg-sky-50/40 p-4 transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg font-extrabold text-sky-700 dark:text-sky-300">
                    {w.emoji && <span className="mr-1.5" aria-hidden="true">{w.emoji}</span>}
                    {w.word}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglishText(w.word, "en-US", 0.9)}
                    aria-label={`Nghe phát âm từ ${w.word}`}
                    className="cursor-pointer rounded-lg p-1.5 text-sky-600 hover:bg-sky-100 dark:text-sky-400 dark:hover:bg-slate-800"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {w.ipaUs} · <em>{w.partOfSpeech}</em>
                </p>
                <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  {w.meaningVi}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {w.explanationVi}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenWordInDictionary(w)}
                className="clay-btn-ghost mt-3 inline-flex w-full items-center justify-center gap-1.5 py-2 text-xs text-sky-800 dark:text-sky-200"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Học sâu & Đặt câu AI</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
