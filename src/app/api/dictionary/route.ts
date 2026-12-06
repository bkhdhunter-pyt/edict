import { NextResponse, type NextRequest } from "next/server";
import {
  GEMINI_FALLBACK_MODEL,
  GEMINI_MODEL,
  createGeminiClient,
  formatGeminiError,
  parseJsonSafe,
  resolveGeminiApiKey,
} from "@/lib/geminiServer";
import { findSeedWord } from "@/data/islands";
import type { WordEntry } from "@/types/app";
import { dictionaryRulesForGrade, learnerLabel, normalizeGrade } from "@/lib/audience";

const WORD_ENTRY_SCHEMA = {
  type: "object",
  properties: {
    word: { type: "string" },
    ipaUk: { type: "string" },
    ipaUs: { type: "string" },
    partOfSpeech: { type: "string" },
    meaningVi: { type: "string" },
    explanationVi: { type: "string" },
    cefr: { type: "string", enum: ["A1", "A2", "B1"] },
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
  ],
};

const DICTIONARY_SYSTEM_INSTRUCTION = `Bạn là Thuyền Trưởng Cáo Sao — trợ lý từ điển tiếng Anh thông thái, vui vẻ dành riêng cho học sinh Việt Nam (mặc định là học sinh THCS lớp 6–9, độ tuổi 11 đến 15, trừ khi có lưu ý khác bên dưới).
Nhiệm vụ của bạn:
1. Giải thích từ hoặc cụm từ tiếng Anh được hỏi bằng tiếng Việt cực kỳ dễ hiểu, trong sáng, tích cực, phù hợp lứa tuổi học đường.
2. Nếu người học gõ từ tiếng Việt (ví dụ: "bền bỉ", "môi trường"), hãy tự động chuyển sang từ tiếng Anh chuẩn nhất tương ứng ở trường "word" và giải thích từ tiếng Anh đó.
3. Nếu người học gõ hơi sai chính tả nhẹ (ví dụ "enviroment"), hãy tự sửa về từ đúng ("environment") ở trường "word".
4. Cung cấp phiên âm IPA chuẩn Anh-Anh (ipaUk) và Anh-Mỹ (ipaUs), từ loại (partOfSpeech), cấp độ gần nhất trong khung A1/A2/B1, 2 câu ví dụ song ngữ gắn với trường lớp/gia đình/thiên nhiên/khoa học tuổi cấp 2, từ đồng nghĩa, trái nghĩa, họ từ (wordFamily kèm từ loại ngắn gọn) và 1 mẹo nhớ từ siêu thú vị dễ thuộc (mnemonicVi).
5. Tuyệt đối từ chối giải thích từ tục tĩu/bạo lực không phù hợp học sinh; trong trường hợp đó hãy trả về từ "kindness" kèm lời nhắn lịch sự ở explanationVi.`;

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

    const client = createGeminiClient(apiKey);
    let outputText: string | null = null;

    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: promptInput,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: WORD_ENTRY_SCHEMA,
        },
      });
      outputText = interaction.output_text ?? null;
    } catch (primaryErr) {
      const check = formatGeminiError(primaryErr);
      if (check.invalidKey) {
        return NextResponse.json(
          { error: check.userMessage, missingApiKey: true },
          { status: 401 }
        );
      }
      // Dự phòng tự động sang gemini-3.5-flash-lite nếu model chính quá tải tạm thời
      const fallback = await client.interactions.create({
        model: GEMINI_FALLBACK_MODEL,
        system_instruction: systemInstruction,
        input: promptInput,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: WORD_ENTRY_SCHEMA,
        },
      });
      outputText = fallback.output_text ?? null;
    }

    const parsed = parseJsonSafe<WordEntry>(outputText);

    return NextResponse.json({
      entry: {
        ...parsed,
        word: parsed.word.trim(),
      },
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
