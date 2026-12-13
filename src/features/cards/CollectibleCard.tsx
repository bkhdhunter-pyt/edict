"use client";

import React, { useRef } from "react";
import { Volume2 } from "lucide-react";
import { RARITY_INFO, type CardDef } from "@/data/cards";
import { speakEnglishText } from "@/lib/sound";

const RARITY_BADGE: Record<CardDef["rarity"], string> = {
  common: "bg-sky-100 text-sky-900",
  rare: "bg-violet-100 text-violet-900",
  epic: "bg-pink-100 text-pink-900",
  legendary: "bg-amber-200 text-amber-950",
};

/**
 * Thẻ sưu tầm lật 3D: mặt trước là hình + tên, mặt sau là kiến thức song ngữ.
 * Thẻ Siêu hiếm / Huyền thoại có viền cầu vồng và ánh sáng chạy theo con trỏ.
 */
export const CollectibleCard: React.FC<{
  card: CardDef;
  owned: boolean;
  glowing?: boolean;
  count?: number;
  flipped?: boolean;
  onClick?: () => void;
  size?: "sm" | "lg";
  className?: string;
  /** Nội dung thêm ở mặt sau (câu đố, nút đổi bụi sao...) */
  backExtra?: React.ReactNode;
}> = ({ card, owned, glowing, count = 0, flipped = false, onClick, size = "sm", className = "", backExtra }) => {
  const ref = useRef<HTMLDivElement>(null);
  const big = size === "lg";
  const shiny = owned && (card.rarity === "epic" || card.rarity === "legendary");

  const onMove = (e: React.PointerEvent) => {
    if (!shiny || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--holo-x", String(x * 2));
    if (!flipped) ref.current.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  };
  const onLeave = () => {
    if (ref.current && !flipped) ref.current.style.transform = "";
  };

  return (
    <div className={`perspective-1000 ${big ? "h-[23rem] w-64" : "h-48 w-36"} ${className}`}>
      <div
        ref={ref}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={owned ? `${card.nameEn} — ${card.nameVi}` : "Thẻ chưa có"}
        onClick={onClick}
        onKeyDown={(e) => {
          if (onClick && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onClick();
          }
        }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={`preserve-3d relative h-full w-full rounded-2xl transition-transform duration-500 ${onClick ? "cursor-pointer" : ""} ${flipped ? "rotate-y-180" : ""}`}
        style={flipped ? { transform: "rotateY(180deg)" } : undefined}
      >
        {/* Mặt trước */}
        <div
          className={`backface-hidden absolute inset-0 rounded-2xl p-1.5 ${owned ? `card-frame-${card.rarity}` : "bg-slate-300 dark:bg-slate-700"} ${glowing ? "card-glow" : ""} ${shiny ? "card-holo" : ""}`}
        >
          <div className="flex h-full flex-col items-center justify-between rounded-xl bg-white/95 p-2 text-center dark:bg-slate-900/95">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${owned ? RARITY_BADGE[card.rarity] : "bg-slate-200 text-slate-500"}`}>
              {RARITY_INFO[card.rarity].nameVi}
            </span>
            <span className={`${big ? "text-8xl" : "text-5xl"} ${owned ? "" : "opacity-25 grayscale"}`} aria-hidden="true">
              {owned ? card.emoji : "❔"}
            </span>
            <div className="min-h-[2.5rem]">
              <p className={`font-extrabold leading-tight text-slate-900 dark:text-white ${big ? "text-xl" : "text-xs"}`}>
                {owned ? card.nameEn : "???"}
              </p>
              <p className={`font-semibold text-slate-500 ${big ? "text-sm" : "text-[10px]"}`}>{owned ? card.nameVi : "Chưa có"}</p>
            </div>
            <div className="flex w-full items-center justify-between text-[10px] font-extrabold">
              <span className={glowing ? "text-amber-500" : "text-slate-400"}>{glowing ? "✨ Phát sáng" : owned && onClick ? "Bấm để lật" : ""}</span>
              {count > 1 ? <span className="text-slate-500">×{count}</span> : null}
            </div>
          </div>
        </div>

        {/* Mặt sau */}
        <div
          className={`backface-hidden rotate-y-180 absolute inset-0 overflow-hidden rounded-2xl p-1.5 ${owned ? `card-frame-${card.rarity}` : "bg-slate-300"}`}
        >
          <div className="flex h-full flex-col gap-1.5 overflow-y-auto rounded-xl bg-white/95 p-3 text-left dark:bg-slate-900/95">
            <div className="flex items-start justify-between gap-1">
              <p className={`font-extrabold text-slate-900 dark:text-white ${big ? "text-base" : "text-xs"}`}>
                {card.emoji} {card.nameEn}
              </p>
              <button
                type="button"
                aria-label="Nghe đọc"
                onClick={(e) => {
                  e.stopPropagation();
                  speakEnglishText(card.factEn, "en-US", 0.9);
                }}
                className="shrink-0 rounded-lg p-1 text-sky-600 hover:bg-sky-100 dark:hover:bg-slate-800"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            <p className={`font-semibold text-slate-800 dark:text-slate-100 ${big ? "text-sm" : "text-[11px]"}`}>{card.factEn}</p>
            <p className={`text-slate-600 dark:text-slate-300 ${big ? "text-xs" : "text-[10px]"}`}>{card.factVi}</p>
            {backExtra}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollectibleCard;
