"use client";

import React, { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { X } from "lucide-react";
import { playChestCoinsSound, playChestShakeSound } from "@/lib/sound";

export interface ChestResult {
  /** Số tiền vàng; null khi đang chờ máy chủ */
  coins: number | null;
  balance?: number;
  xp: number;
  /** Lỗi khi mở rương (mất mạng...) */
  error?: string;
  /** Chưa có hồ sơ gia đình nên không có tiền vàng */
  guest?: boolean;
}

const CHEERS: Record<number, string> = {
  1: "Một đồng vàng lấp lánh! Mai mở tiếp nhé!",
  2: "Hai đồng vàng! Em chăm quá!",
  3: "Mưa vàng nhẹ! Tuyệt vời!",
  4: "Bốn đồng vàng! Hôm nay em may mắn ghê!",
  5: "RƯƠNG HOÀNG KIM! 5 đồng vàng!",
};

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const ChestOpenModal: React.FC<{
  result: ChestResult | null;
  soundEnabled: boolean;
  onClose: () => void;
  onGoTreasure?: () => void;
}> = ({ result, soundEnabled, onClose, onGoTreasure }) => {
  const [phase, setPhase] = useState<"shake" | "open">("shake");
  const [minShakeDone, setMinShakeDone] = useState(false);
  const celebrated = useRef(false);
  const visible = result !== null;

  // Rung rương ít nhất 1,8 giây cho hồi hộp
  useEffect(() => {
    if (!visible) return;
    setPhase("shake");
    setMinShakeDone(false);
    celebrated.current = false;
    playChestShakeSound(soundEnabled);
    const t = window.setTimeout(() => setMinShakeDone(true), reducedMotion() ? 300 : 1800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const ready = result !== null && (result.coins !== null || result.guest || Boolean(result.error));
  useEffect(() => {
    if (!minShakeDone || !ready || celebrated.current || !result) return;
    celebrated.current = true;
    setPhase("open");
    const coins = result.coins ?? 0;
    playChestCoinsSound(Math.max(1, coins), soundEnabled);
    if (!reducedMotion()) {
      const gold = ["#FBBF24", "#F59E0B", "#FDE68A", "#FFFFFF"];
      confetti({ particleCount: 60 + coins * 25, spread: 70 + coins * 8, origin: { y: 0.45 }, colors: gold });
      if (coins >= 5) {
        window.setTimeout(() => confetti({ particleCount: 120, angle: 60, spread: 70, origin: { x: 0 }, colors: gold }), 350);
        window.setTimeout(() => confetti({ particleCount: 120, angle: 120, spread: 70, origin: { x: 1 }, colors: gold }), 500);
      }
    }
  }, [minShakeDone, ready, result, soundEnabled]);

  if (!result) return null;
  const coins = result.coins ?? 0;
  const golden = coins >= 5;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mở Rương Kho Báu"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={phase === "open" ? onClose : undefined}
    >
      <div
        className={`clay-card relative w-full max-w-sm overflow-hidden p-6 text-center ${golden && phase === "open" ? "animate-gold-glow" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {phase === "open" ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute right-3 top-3 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        ) : null}

        {phase === "shake" ? (
          <>
            <div className="animate-chest-shake mx-auto inline-block text-8xl" aria-hidden="true">
              🧰
            </div>
            <p className="mt-4 text-lg font-extrabold text-amber-700 dark:text-amber-300">Rương đang rung…</p>
            <p className="text-sm text-slate-500">Bên trong có gì nhỉ?</p>
          </>
        ) : (
          <>
            <div className="animate-chest-pop text-7xl" aria-hidden="true">
              {result.error ? "🧰" : golden ? "👑" : "🎁"}
            </div>
            {result.guest ? (
              <>
                <p className="mt-3 text-xl font-extrabold text-slate-900 dark:text-white">+{result.xp} XP</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Tạo hồ sơ gia đình để rương có thêm <strong>tiền vàng</strong> đổi quà thật cùng bố mẹ nhé!
                </p>
              </>
            ) : result.error ? (
              <p className="mt-3 text-sm font-semibold text-rose-600">{result.error}</p>
            ) : (
              <>
                <div className="mt-3 flex justify-center gap-1.5" aria-label={`${coins} tiền vàng`}>
                  {Array.from({ length: coins }, (_, i) => (
                    <span
                      key={i}
                      className="animate-coin-fly inline-block text-4xl"
                      style={{ animationDelay: `${0.18 + i * 0.16}s` }}
                    >
                      🪙
                    </span>
                  ))}
                </div>
                <p
                  className={`mt-3 text-2xl font-extrabold ${golden ? "text-amber-500" : "text-slate-900 dark:text-white"}`}
                >
                  +{coins} tiền vàng · +{result.xp} XP
                </p>
                <p className="mt-1 text-sm font-bold text-slate-600 dark:text-slate-300">{CHEERS[coins] ?? ""}</p>
                {typeof result.balance === "number" ? (
                  <p className="mt-2 text-xs font-semibold text-slate-500">Trong ví: {result.balance} 🪙</p>
                ) : null}
              </>
            )}
            <div className="mt-5 flex justify-center gap-2">
              {!result.guest && onGoTreasure ? (
                <button type="button" onClick={onGoTreasure} className="clay-btn-gold px-4 py-2 text-sm">
                  Xem Kho Báu
                </button>
              ) : null}
              <button type="button" onClick={onClose} className="clay-btn-primary px-4 py-2 text-sm">
                Tuyệt!
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChestOpenModal;
