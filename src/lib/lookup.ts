"use client";

import type { WordEntry } from "@/types/app";
import { findSeedEmoji, findSeedWord } from "@/data/islands";
import { getCachedWord, setCachedWord } from "@/lib/storage";
import { isPrimaryGrade } from "@/lib/audience";

export interface LookupResult {
  entry?: WordEntry;
  error?: string;
  missingApiKey?: boolean;
  /** true nếu trả về bản rút gọn có sẵn vì không gọi được AI */
  offlineLite?: boolean;
}

/**
 * Thứ tự tra: từ đầy đủ có sẵn → bộ nhớ đệm → Gemini AI → bản rút gọn có sẵn (khi mất mạng / chưa có key).
 */
export async function lookupWord(
  rawQuery: string,
  apiKey: string,
  /** Lớp của bé: AI giải thích đúng tầm tuổi */
  grade?: number
): Promise<LookupResult> {
  const result = await lookupWordInner(rawQuery, apiKey, grade);
  if (result.entry && !result.entry.emoji) {
    const emoji = findSeedEmoji(result.entry.word);
    if (emoji) return { ...result, entry: { ...result.entry, emoji } };
  }
  return result;
}

async function lookupWordInner(
  rawQuery: string,
  apiKey: string,
  grade?: number
): Promise<LookupResult> {
  const primary = isPrimaryGrade(grade);
  const query = rawQuery.trim();
  if (!query) return { error: "Bạn hãy nhập một từ nhé!" };

  const seed = findSeedWord(query);
  // Bé tiểu học: lời giải có sẵn viết cho cấp 2 → ưu tiên bản AI viết riêng cho bé
  if (seed && !seed.isLite && !primary) return { entry: seed };

  const cached = await getCachedWord(query, primary);
  if (cached) return { entry: cached };

  try {
    // Không để bé chờ mãi: quá 45 giây thì dừng và dùng bản có sẵn
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45_000);
    const res = await fetch("/api/dictionary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, apiKey, grade }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));
    const data = (await res.json()) as {
      entry?: WordEntry;
      source?: string;
      error?: string;
      missingApiKey?: boolean;
    };
    if (res.ok && data.entry) {
      if (data.source === "gemini") {
        const enriched: WordEntry = { ...data.entry, topicId: seed?.topicId };
        delete enriched.isLite;
        if (primary) enriched.forPrimary = true;
        else delete enriched.forPrimary;
        // Lưu theo chữ đã gõ; chỉ ghi thêm theo từ AI trả về khi đúng y nguyên,
        // để lời giải của "annulus" không đè lên từ "ring" và ngược lại
        await setCachedWord(enriched, primary, query);
        if ((enriched.matchType ?? "exact") === "exact") await setCachedWord(enriched, primary);
        return { entry: enriched };
      }
      return {
        entry: data.entry,
        // Bé tiểu học mà AI chưa trả lời: đang xem tạm bản có sẵn
        offlineLite: Boolean(data.entry.isLite) || primary,
      };
    }
    if (seed) return { entry: seed, offlineLite: true };
    return {
      error:
        data.error ??
        "Không tìm thấy từ này, bạn thử kiểm tra lại chính tả nhé!",
      missingApiKey: Boolean(data.missingApiKey),
    };
  } catch {
    if (seed) return { entry: seed, offlineLite: true };
    return {
      error:
        "Kết nối mạng đang gián đoạn. Bạn vẫn có thể học hàng trăm từ có sẵn trên các Đảo và bài SGK nhé!",
    };
  }
}
