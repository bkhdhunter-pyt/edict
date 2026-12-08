import { NextResponse, type NextRequest } from "next/server";
import {
  createGeminiClient,
  generateStructuredJson,
  formatGeminiError,
  parseJsonSafe,
  resolveGeminiApiKey,
} from "@/lib/geminiServer";
import { findSeedWord } from "@/data/islands";
import type { WordEntry } from "@/types/app";
import {
  dictionaryRulesForGrade,
  isPrimaryGrade,
  learnerLabel,
  normalizeGrade,
} from "@/lib/audience";
import { getKv } from "@/lib/familyStore";

/** Cho phép hàm chạy tới 60 giây trên Vercel (mặc định có thể ngắn hơn) */
export const maxDuration = 60;

const CACHE_TTL_SECONDS = 60 * 60 * 24 * 120;

const WORD_ENTRY_SCHEMA = {
  type: "object",
  properties: {
    word: { type: "string" },
    ipaUk: { type: "string" },
    ipaUs: { type: "string" },
    partOfSpeech: { type: "string" },
    meaningVi: { type: "string" },
    explanationVi: { type: "string" },
    cefr: { type: "string", enum: ["A1", "A2", "B1", "B2", "C1", "C2"] },
    matchType: { type: "string", enum: ["exact", "corrected", "translated", "unknown"] },
    usageNote: { type: "string" },
    examples: {
      type: "array",
      items: {
        type: "object",
        properties: {
          en: { type: "string" },
          vi: { type: "string" },
        },
        required: ["en", "vi"],
      },
    },
    synonyms: { type: "array", items: { type: "string" } },
    antonyms: { type: "array", items: { type: "string" } },
    wordFamily: { type: "array", items: { type: "string" } },
    mnemonicVi: { type: "string" },
  },
  required: [
    "word",
    "ipaUk",
    "ipaUs",
    "partOfSpeech",
    "meaningVi",
    "explanationVi",
    "cefr",
    "examples",
    "synonyms",
    "antonyms",
    "wordFamily",
    "mnemonicVi",
    "matchType",
    "usageNote",
  ],
};

const DICTIONARY_SYSTEM_INSTRUCTION = `Bạn là Thuyền Trưởng Cáo Sao — trợ lý từ điển tiếng Anh thông thái, vui vẻ dành riêng cho học sinh Việt Nam (mặc định là học sinh THCS lớp 6–9, độ tuổi 11 đến 15, trừ khi có lưu ý khác bên dưới).
Nhiệm vụ của bạn:
1. Giải thích từ hoặc cụm từ tiếng Anh được hỏi bằng tiếng Việt cực kỳ dễ hiểu, trong sáng, tích cực, phù hợp lứa tuổi học đường.
2. GIỮ NGUYÊN từ được hỏi nếu đó là một từ tiếng Anh có thật — kể cả từ hiếm, từ học thuật, từ chuyên ngành (ví dụ "annulus", "photosynthesis") hay tiếng lóng/từ mới trên mạng (ví dụ "woke", "ghosting"). Tuyệt đối KHÔNG thay bằng từ đồng nghĩa hay từ dễ hơn (ví dụ hỏi "annulus" thì "word" phải là "annulus", không phải "ring"); từ dễ hơn hãy đưa vào synonyms. Khi đó matchType = "exact".
3. Nếu người học gõ từ tiếng Việt (ví dụ: "bền bỉ", "môi trường"), hãy chuyển sang từ tiếng Anh chuẩn nhất ở trường "word" và giải thích từ đó; matchType = "translated".
4. Chỉ khi chuỗi được gõ KHÔNG phải từ tiếng Anh có thật mà rõ ràng là gõ sai chính tả (ví dụ "enviroment"), mới sửa về từ đúng ("environment"); matchType = "corrected".
5. Nếu không phải từ tiếng Anh/tiếng Việt nào và không đoán được từ đúng, đặt matchType = "unknown", "word" giữ nguyên chuỗi đã gõ, các trường khác để ngắn gọn hoặc rỗng.
6. usageNote: ghi chú ngắn bằng tiếng Việt nếu từ đặc biệt — tiếng lóng / từ mới trên mạng xã hội (nêu cả nghĩa gốc lẫn nghĩa lóng, ví dụ "woke": quá khứ của "wake" và nghĩa lóng mới), từ chuyên ngành (nêu ngành: toán, sinh học...), từ trang trọng hoặc cổ. Từ thông thường thì để chuỗi rỗng. Với từ lóng nhạy cảm, giải thích trung lập, khách quan, phù hợp tuổi học sinh.
7. Cung cấp phiên âm IPA chuẩn Anh-Anh (ipaUk) và Anh-Mỹ (ipaUs), từ loại (partOfSpeech), cấp độ CEFR thật của từ (A1–C2; từ chuyên ngành thường là C1/C2), 2 câu ví dụ song ngữ gắn với trường lớp/gia đình/thiên nhiên/khoa học tuổi cấp 2, từ đồng nghĩa, trái nghĩa, họ từ (wordFamily kèm từ loại ngắn gọn) và 1 mẹo nhớ từ siêu thú vị dễ thuộc (mnemonicVi).
8. Tuyệt đối từ chối giải thích từ tục tĩu/bạo lực không phù hợp học sinh; trong trường hợp đó hãy trả về từ "kindness" kèm lời nhắn lịch sự ở explanationVi.`;

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = (await req.json()) as { query?: string; apiKey?: string; grade?: number };
    const rawQuery = body.query?.trim() ?? "";
    const grade = normalizeGrade(body.grade);
    const systemInstruction = DICTIONARY_SYSTEM_INSTRUCTION + dictionaryRulesForGrade(grade);
    const promptInput = `Hãy tra cứu và giải thích chi tiết từ/cụm từ sau cho ${learnerLabel(grade)}: "${rawQuery}"`;

    if (!rawQuery || rawQuery.length > 80) {
      return NextResponse.json(
        { error: "Vui lòng nhập một từ hoặc cụm từ ngắn (tối đa 80 ký tự)." },
        { status: 400 }
      );
    }

    const apiKey = resolveGeminiApiKey(req, body.apiKey);
    const seedMatch = findSeedWord(rawQuery);

    if (!apiKey) {
      if (seedMatch) {
        return NextResponse.json({
          entry: seedMatch,
          source: "seed",
          aiConfigured: false,
        });
      }
      return NextResponse.json(
        {
          error:
            "Chưa cấu hình GEMINI_API_KEY trên Vercel hoặc trong phần Cài đặt. Bạn hãy thêm GEMINI_API_KEY để tra cứu không giới hạn bằng AI nhé!",
          missingApiKey: true,
        },
        { status: 401 }
      );
    }

    // Bộ nhớ dùng chung trên máy chủ: anh chị em tra cùng một từ thì lần sau có ngay
    const kv = getKv();
    const cacheKey = `edict:dict:v2:${isPrimaryGrade(grade) ? `p${grade}` : "s"}:${rawQuery.toLowerCase()}`;
    if (kv) {
      const hit = await kv.get<WordEntry>(cacheKey).catch(() => null);
      if (hit?.word) {
        return NextResponse.json({ entry: hit, source: "gemini", aiConfigured: true, cached: true });
      }
    }

    const client = createGeminiClient(apiKey);
    const outputText = await generateStructuredJson(client, {
      systemInstruction,
      input: promptInput,
      schema: WORD_ENTRY_SCHEMA,
      maxOutputTokens: 1400,
    });

    const parsed = parseJsonSafe<Omit<WordEntry, "matchType"> & { matchType?: string }>(outputText);

    if (parsed.matchType === "unknown" || !parsed.word?.trim()) {
      return NextResponse.json(
        {
          error: `Cáo Sao không tìm thấy từ "${rawQuery}" trong tiếng Anh. Bạn kiểm tra lại chính tả nhé!`,
        },
        { status: 404 }
      );
    }

    const word = parsed.word.trim();
    // AI lỡ đổi sang từ khác dù không phải dịch từ tiếng Việt → đánh dấu để báo cho người học
    const changed = word.toLowerCase() !== rawQuery.toLowerCase();
    const matchType: WordEntry["matchType"] =
      parsed.matchType === "translated" ? "translated" : changed ? "corrected" : "exact";
    const entry: WordEntry = {
      ...parsed,
      word,
      matchType,
      usageNote: parsed.usageNote?.trim() || undefined,
    };
    if (kv && entry.word) {
      await kv.set(cacheKey, entry, CACHE_TTL_SECONDS).catch(() => undefined);
    }
    return NextResponse.json({
      entry,
      source: "gemini",
      aiConfigured: true,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    return NextResponse.json(
      {
        error: formatted.userMessage,
        missingApiKey: formatted.invalidKey,
      },
      { status: formatted.invalidKey ? 401 : 500 }
    );
  }
}
