"use client";

import { emitMood, type MoodSignal } from "@/lib/pets";

let victoryAudio: HTMLAudioElement | null = null;

function getVictoryAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!victoryAudio) {
    victoryAudio = new Audio("/audio/victory.mp3");
    victoryAudio.preload = "auto";
    victoryAudio.volume = 0.85;
  }
  return victoryAudio;
}

/**
 * Phát âm thanh chiến thắng từ file Am-thanh-chien-thang.mp3 (được lưu tại /audio/victory.mp3)
 * khi người học lên cấp mới (Level Up).
 */
export function playVictoryLevelUpSound(enabled = true): void {
  emitMood("levelup");
  if (!enabled || typeof window === "undefined") return;
  try {
    const audio = getVictoryAudio();
    if (!audio) return;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Trình duyệt chặn tự phát nếu chưa có tương tác chuột; bỏ qua an toàn
      });
    }
  } catch {
    // Fallback an toàn nếu thiết bị không có đầu ra âm thanh
  }
}

/**
 * Âm báo nhẹ nhàng bằng Web Audio API khi cộng XP, lật thẻ, chọn đáp án đúng/sai.
 * Đúng: tiếng chuông "ding-ding" trong trẻo; sai: tiếng "bộp" trầm, mềm, không chói tai.
 */
export function playUiTone(
  type: "xp" | "correct" | "wrong" | "flip",
  enabled = true
): void {
  if (type !== "flip") emitMood(type as MoodSignal);
  if (!enabled || typeof window === "undefined") return;
  if (type === "correct") {
    playSequence([
      { f: 880, t: 0, d: 0.18, v: 0.09, type: "sine" },
      { f: 1760, t: 0, d: 0.12, v: 0.025, type: "sine" },
      { f: 1318.5, t: 0.09, d: 0.3, v: 0.1, type: "sine" },
      { f: 2637, t: 0.09, d: 0.18, v: 0.025, type: "sine" },
    ]);
  } else if (type === "wrong") {
    playSequence([
      { f: 220, t: 0, d: 0.16, v: 0.12, type: "triangle", to: 150 },
      { f: 165, t: 0.12, d: 0.2, v: 0.08, type: "triangle", to: 120 },
    ]);
  } else if (type === "flip") {
    playSequence([{ f: 420, t: 0, d: 0.08, v: 0.06, type: "sine", to: 640 }]);
  } else {
    playSequence([
      { f: 1046.5, t: 0, d: 0.12, v: 0.06, type: "sine" },
      { f: 1568, t: 0.06, d: 0.18, v: 0.06, type: "sine" },
    ]);
  }
}

/**
 * Đọc văn bản tiếng Anh bằng giọng chuẩn Anh-Anh (en-GB) hoặc Anh-Mỹ (en-US)
 */
export function speakEnglishText(
  text: string,
  accent: "en-GB" | "en-US" = "en-US",
  rate = 0.92
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find(
      (v) =>
        v.lang.toLowerCase().replace("_", "-") === accent.toLowerCase() &&
        (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Microsoft"))
    ) ||
    voices.find((v) => v.lang.toLowerCase().replace("_", "-") === accent.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en"));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }
  window.speechSynthesis.speak(utterance);
}

type ToneStep = {
  f: number;
  t: number;
  d: number;
  v?: number;
  type?: OscillatorType;
  /** Trượt cao độ tới tần số này */
  to?: number;
};

/** Phát một chuỗi nốt ngắn (dùng chung cho rương, chuông nghỉ) */
function playSequence(steps: ToneStep[]): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const start = ctx.currentTime + 0.02;
    let end = 0;
    for (const s of steps) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = s.type ?? "triangle";
      osc.frequency.setValueAtTime(s.f, start + s.t);
      if (s.to) osc.frequency.exponentialRampToValueAtTime(s.to, start + s.t + s.d);
      gain.gain.setValueAtTime(s.v ?? 0.1, start + s.t);
      gain.gain.exponentialRampToValueAtTime(0.001, start + s.t + s.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start + s.t);
      osc.stop(start + s.t + s.d + 0.02);
      end = Math.max(end, s.t + s.d);
    }
    window.setTimeout(() => void ctx.close().catch(() => undefined), (end + 0.3) * 1000);
  } catch {
    // Bỏ qua nếu Web Audio không khả dụng
  }
}

/** Rương rung "cạch cạch" trước khi bật nắp */
export function playChestShakeSound(enabled = true): void {
  if (!enabled || typeof window === "undefined") return;
  playSequence([
    { f: 140, t: 0, d: 0.08, v: 0.12, type: "square" },
    { f: 120, t: 0.22, d: 0.08, v: 0.12, type: "square" },
    { f: 160, t: 0.5, d: 0.1, v: 0.13, type: "square" },
  ]);
}

/** Nắp bật + tiếng "keng" cho từng đồng vàng; 5 đồng thì thêm hồi kèn nhỏ */
export function playChestCoinsSound(coins: number, enabled = true): void {
  emitMood("reward");
  if (!enabled || typeof window === "undefined") return;
  const steps: ToneStep[] = [{ f: 330, t: 0, d: 0.18, v: 0.1, type: "sawtooth" }];
  for (let i = 0; i < coins; i++) {
    const t = 0.18 + i * 0.16;
    steps.push({ f: 1318.5, t, d: 0.12, v: 0.09, type: "sine" });
    steps.push({ f: 1975.5, t: t + 0.04, d: 0.16, v: 0.06, type: "sine" });
  }
  if (coins >= 5) {
    const t = 0.25 + coins * 0.16;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      steps.push({ f, t: t + i * 0.1, d: 0.3, v: 0.1, type: "triangle" })
    );
  }
  playSequence(steps);
}

/** Chuông gió êm báo giờ nghỉ */
export function playBreakChime(enabled = true): void {
  emitMood("break");
  if (!enabled || typeof window === "undefined") return;
  playSequence(
    [784, 659.25, 523.25, 659.25].map((f, i) => ({ f, t: i * 0.35, d: 1.1, v: 0.07, type: "sine" as const }))
  );
}

/** Chuỗi câu đúng liên tiếp: càng dài càng nhiều nốt (3, 5, 7...) */
export function playComboSound(streak: number, enabled = true): void {
  emitMood("combo");
  if (!enabled || typeof window === "undefined") return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568];
  const n = Math.min(notes.length, 2 + Math.floor(streak / 2));
  playSequence(notes.slice(0, n).map((f, i) => ({ f, t: i * 0.07, d: 0.22, v: 0.08, type: "triangle" as const })));
}

/** Tiếng đồng xu rơi vào ví */
export function playCoinSound(enabled = true): void {
  if (!enabled || typeof window === "undefined") return;
  playSequence([
    { f: 1975.5, t: 0, d: 0.08, v: 0.07, type: "square" },
    { f: 2637, t: 0.07, d: 0.3, v: 0.06, type: "square" },
  ]);
}

/** Hồi kèn ngắn khi chạm Mốc chăm chỉ */
export function playMilestoneFanfare(enabled = true): void {
  emitMood("reward");
  if (!enabled || typeof window === "undefined") return;
  const seq: Array<[number, number, number]> = [
    [523.25, 0, 0.14],
    [523.25, 0.16, 0.14],
    [523.25, 0.32, 0.14],
    [659.25, 0.48, 0.4],
    [587.33, 0.9, 0.14],
    [659.25, 1.06, 0.14],
    [783.99, 1.22, 0.6],
  ];
  playSequence(
    seq.flatMap(([f, t, d]) => [
      { f, t, d, v: 0.09, type: "triangle" as const },
      { f: f * 2, t, d, v: 0.03, type: "sine" as const },
    ])
  );
}
