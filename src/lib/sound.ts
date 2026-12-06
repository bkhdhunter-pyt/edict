"use client";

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
 * Âm báo nhẹ nhàng bằng Web Audio API khi cộng XP, lật thẻ, chọn đáp án đúng/sai
 */
export function playUiTone(
  type: "xp" | "correct" | "wrong" | "flip",
  enabled = true
): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === "correct") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === "wrong") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.linearRampToValueAtTime(170, now + 0.22);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "flip") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.07);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
    }
  } catch {
    // Bỏ qua nếu Web Audio không khả dụng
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
