"use client";

import React, { useEffect, useRef, useState } from "react";
import { playCoinSound } from "@/lib/sound";

/** Ví vàng trên thanh đầu trang: nảy lên + hiện "+N" mỗi khi có thêm tiền vàng */
export const WalletChip: React.FC<{
  balance: number;
  soundEnabled: boolean;
  onClick: () => void;
}> = ({ balance, soundEnabled, onClick }) => {
  const prev = useRef<number | null>(null);
  const [gain, setGain] = useState<{ n: number; key: number } | null>(null);

  useEffect(() => {
    const before = prev.current;
    prev.current = balance;
    if (before === null || balance <= before) return;
    setGain({ n: balance - before, key: Date.now() });
    // Đợi hoạt hình rương xong mới "keng" vào ví
    const t1 = window.setTimeout(() => playCoinSound(soundEnabled), 300);
    const t2 = window.setTimeout(() => setGain(null), 2200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [balance]);

  return (
    <button
      type="button"
      onClick={onClick}
      title="Ví tiền vàng — bấm để vào Kho Báu"
      className="relative inline-flex items-center gap-1 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-100 to-amber-200 px-3 py-1.5 text-xs font-extrabold text-amber-900 transition hover:brightness-105 dark:border-amber-600/60 dark:from-amber-900/50 dark:to-amber-950/50 dark:text-amber-200"
    >
      <span key={gain?.key ?? "idle"} className={`inline-block text-base ${gain ? "animate-chest-pop" : ""}`} aria-hidden="true">
        🪙
      </span>
      <span className="tabular-nums">{balance}</span>
      {gain ? (
        <span
          key={`g${gain.key}`}
          className="animate-coin-rise pointer-events-none absolute -top-3 right-1 text-sm font-extrabold text-amber-600 dark:text-amber-300"
          aria-live="polite"
        >
          +{gain.n}
        </span>
      ) : null}
    </button>
  );
};

export default WalletChip;
