"use client";

import canvasConfetti from "canvas-confetti";

/**
 * Cài đặt "Hiệu ứng nhẹ": ít pháo giấy, không rung máy.
 * Máy bật "giảm chuyển động" (prefers-reduced-motion) thì không bắn pháo giấy.
 */

const LIGHT_KEY = "edict_light_effects_v1";
export const EFFECTS_CHANGED = "edict:effects-changed";

export function isLightEffects(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(LIGHT_KEY) === "1";
}

export function setLightEffects(on: boolean): void {
  window.localStorage.setItem(LIGHT_KEY, on ? "1" : "0");
  window.dispatchEvent(new CustomEvent(EFFECTS_CHANGED));
}

/** Thay cho canvas-confetti: tự giảm theo cài đặt của bé */
export default function confetti(options: canvasConfetti.Options = {}): void {
  if (typeof window === "undefined") return;
  const light = isLightEffects();
  const count = options.particleCount ?? 50;
  void canvasConfetti({
    ...options,
    particleCount: light ? Math.max(8, Math.round(count * 0.15)) : count,
    disableForReducedMotion: true,
  });
}

/** Rung nhẹ trên điện thoại (bỏ qua nếu bật hiệu ứng nhẹ hoặc máy không hỗ trợ) */
export function vibrate(pattern: number | number[]): void {
  if (typeof navigator === "undefined" || isLightEffects()) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // trình duyệt không cho rung thì thôi
  }
}
