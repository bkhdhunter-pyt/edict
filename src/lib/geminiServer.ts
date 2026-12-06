import { GoogleGenAI } from "@google/genai";
import type { NextRequest } from "next/server";

export const GEMINI_MODEL = "gemini-3.8-flash";
export const GEMINI_FALLBACK_MODEL = "gemini-3.5-flash-lite";

export function cleanApiKeyString(raw: string | undefined | null): string {
  if (!raw) return "";
  return raw
    .replace(/["'\s\u200B-\u200D\uFEFF]/g, "")
    .replace(/[^\x21-\x7E]/g, "");
}

export function resolveGeminiApiKey(
  req: NextRequest,
  bodyApiKey?: string
): string | null {
  const envKey = cleanApiKeyString(process.env.GEMINI_API_KEY);
  if (envKey && envKey !== "your_gemini_api_key_here") {
    return envKey;
  }
  const bodyKey = cleanApiKeyString(bodyApiKey);
  if (bodyKey) {
    return bodyKey;
  }
  const headerKey = cleanApiKeyString(req.headers.get("x-custom-gemini-key"));
  if (headerKey) {
    return headerKey;
  }
  return null;
}

export function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey });
}

export function formatGeminiError(err: unknown): {
  userMessage: string;
  invalidKey: boolean;
} {
  const errObj = err as { body?: unknown; message?: string; statusCode?: number };
  const bodyText =
    typeof errObj?.body === "string"
      ? errObj.body
      : errObj?.message ?? "Lỗi không xác định";

  if (
    bodyText.includes("API_KEY_INVALID") ||
    bodyText.includes("API key not valid")
  ) {
    return {
      userMessage:
        "Khóa Gemini API Key chưa chính xác hoặc đã hết hiệu lực. Bạn vui lòng kiểm tra lại khóa trong mục Sổ Tay & Cấp Độ -> Cài Đặt nhé!",
      invalidKey: true,
    };
  }

  if (bodyText.includes("RESOURCE_EXHAUSTED") || errObj?.statusCode === 429) {
    return {
      userMessage:
        "Khóa API đang tạm chạm giới hạn số lượt gọi miễn phí trong phút này. Bạn chờ khoảng 20–30 giây rồi bấm thử lại nhé!",
      invalidKey: false,
    };
  }

  return {
    userMessage: `Phản hồi từ máy chủ AI: ${
      err instanceof Error ? err.message : "Lỗi kết nối tới Gemini API"
    }`,
    invalidKey: false,
  };
}

export function parseJsonSafe<T>(rawText: string | null | undefined): T {
  if (!rawText) {
    throw new Error("Không nhận được dữ liệu phản hồi từ AI.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}
