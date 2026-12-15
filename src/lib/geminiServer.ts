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

/* ------------------------------------------------------------------ */
/*  Gọi AI nhanh: tắt "suy nghĩ dài", có hạn chờ, chạy song song dự phòng */
/* ------------------------------------------------------------------ */

/** Mỗi lần gọi model tối đa bao lâu (ms) */
const CALL_TIMEOUT_MS = 20_000;
/** Model chính chưa trả lời sau chừng này thì gọi thêm model dự phòng chạy song song */
const HEDGE_AFTER_MS = 6_000;

/** Một khối nội dung gửi kèm: chữ, tài liệu PDF hoặc ảnh (base64) */
export type InputBlock =
  | { type: "text"; text: string }
  | { type: "document"; data: string; mime_type: string }
  | { type: "image"; data: string; mime_type: string };

interface StructuredRequest {
  systemInstruction: string;
  input: string | InputBlock[];
  schema: Record<string, unknown>;
  maxOutputTokens?: number;
  /** Hạn chờ mỗi lần gọi (mặc định 20 giây) */
  timeoutMs?: number;
  /** Sau chừng này mà model chính chưa xong thì gọi thêm model dự phòng (mặc định 6 giây) */
  hedgeAfterMs?: number;
  /** Mức suy nghĩ của model (mặc định "minimal" cho nhanh) */
  thinking?: "minimal" | "low" | "medium";
}

function isThinkingConfigError(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message ?? err ?? "");
  return /thinking/i.test(msg) && /(invalid|unsupported|not supported|400)/i.test(msg);
}

async function callModel(
  client: GoogleGenAI,
  model: string,
  req: StructuredRequest,
  signal: AbortSignal
): Promise<string | null> {
  const base = {
    model,
    system_instruction: req.systemInstruction,
    // Thư viện chấp nhận chuỗi hoặc danh sách khối nội dung (chữ / tài liệu / ảnh)
    input: req.input as string,
    store: false,
    response_format: {
      type: "text" as const,
      mime_type: "application/json",
      schema: req.schema,
    },
  };
  const options = { timeout_ms: req.timeoutMs ?? CALL_TIMEOUT_MS, maxRetries: 0, signal };
  try {
    const res = await client.interactions.create(
      {
        ...base,
        // Từ điển cho học sinh không cần suy luận dài: trả lời nhanh hơn rất nhiều
        generation_config: {
          thinking_level: req.thinking ?? "minimal",
          max_output_tokens: req.maxOutputTokens ?? 1600,
        },
      },
      options
    );
    return res.output_text ?? null;
  } catch (err) {
    // Model không hỗ trợ mức suy nghĩ "minimal" → gọi lại với cấu hình mặc định
    if (!signal.aborted && isThinkingConfigError(err)) {
      const res = await client.interactions.create(base, options);
      return res.output_text ?? null;
    }
    throw err;
  }
}

/**
 * Gọi model chính; nếu sau vài giây chưa xong (hoặc lỗi) thì gọi thêm model dự phòng,
 * lấy kết quả nào về trước. Khoá API sai → báo lỗi ngay.
 */
export function generateStructuredJson(
  client: GoogleGenAI,
  req: StructuredRequest
): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const controller = new AbortController();
    let done = false;
    let started = 0;
    let failures = 0;
    let fallbackStarted = false;
    let lastError: unknown = null;

    const finish = (text: string | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      controller.abort();
      resolve(text);
    };

    const fail = (err: unknown) => {
      if (done) return;
      lastError = err;
      failures += 1;
      if (formatGeminiError(err).invalidKey) {
        done = true;
        clearTimeout(timer);
        controller.abort();
        reject(err);
        return;
      }
      if (!fallbackStarted) {
        startFallback();
        return;
      }
      if (failures >= started) {
        done = true;
        clearTimeout(timer);
        reject(lastError);
      }
    };

    const run = (model: string) => {
      started += 1;
      callModel(client, model, req, controller.signal).then(finish, fail);
    };

    const startFallback = () => {
      if (fallbackStarted || done) return;
      fallbackStarted = true;
      run(GEMINI_FALLBACK_MODEL);
    };

    const timer = setTimeout(startFallback, req.hedgeAfterMs ?? HEDGE_AFTER_MS);
    run(GEMINI_MODEL);
  });
}
