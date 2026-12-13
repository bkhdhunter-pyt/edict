import { learnerLabel, normalizeGrade, tutorRulesForGrade } from "@/lib/audience";
import { NextResponse, type NextRequest } from "next/server";
import {
  createGeminiClient,
  formatGeminiError,
  generateStructuredJson,
  parseJsonSafe,
  resolveGeminiApiKey,
} from "@/lib/geminiServer";
import type { GrammarChatReply, SentenceCheckResult } from "@/types/app";

export const maxDuration = 60;

const SENTENCE_CHECK_SCHEMA = {
  type: "object",
  properties: {
    isCorrect: { type: "boolean" },
    score: { type: "number" },
    correctedSentence: { type: "string" },
    feedbackVi: { type: "string" },
    grammarTipVi: { type: "string" },
    betterAlternative: { type: "string" },
  },
  required: [
    "isCorrect",
    "score",
    "correctedSentence",
    "feedbackVi",
    "grammarTipVi",
    "betterAlternative",
  ],
};

const GRAMMAR_QA_SCHEMA = {
  type: "object",
  properties: {
    answerVi: { type: "string" },
    formula: { type: "string" },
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
    quickTipVi: { type: "string" },
  },
  required: ["answerVi", "formula", "examples", "quickTipVi"],
};

const GRATITUDE_SCHEMA = {
  type: "object",
  properties: {
    correctedText: { type: "string" },
    hasMistakes: { type: "boolean" },
    praiseVi: { type: "string" },
    tipVi: { type: "string" },
  },
  required: ["correctedText", "hasMistakes", "praiseVi", "tipVi"],
};

const TUTOR_SYSTEM_INSTRUCTION = `Bạn là Thuyền Trưởng Cáo Sao — gia sư tiếng Anh tận tâm, ấm áp, luôn khích lệ học sinh Việt Nam (mặc định học sinh cấp 2, lớp 6–9, trừ khi có lưu ý khác bên dưới).
Nguyên tắc phản hồi:
- Giải thích ngắn gọn, rõ ràng, dễ hiểu, không dùng thuật ngữ hàn lâm phức tạp.
- Khi chấm câu học sinh tự đặt: luôn khen điểm làm tốt trước, sau đó nhẹ nhàng chỉ ra lỗi chia thì, mạo từ (a/an/the), giới từ hoặc chính tả nếu có; chấm điểm từ 1 đến 10 công bằng và khích lệ.
- Khi giải đáp ngữ pháp cấp 2: cung cấp công thức dễ nhớ, 2 ví dụ song ngữ vui tươi và 1 mẹo tránh bẫy thường gặp trong bài kiểm tra tiếng Anh THCS.
- Chỉ trả lời các nội dung học tiếng Anh lành mạnh, phù hợp lứa tuổi 11–15.`;

type TutorRequestBody =
  | {
      mode: "sentence_check";
      targetWord: string;
      sentence: string;
      apiKey?: string;
      grade?: number;
    }
  | {
      mode: "gratitude";
      text: string;
      apiKey?: string;
      grade?: number;
    }
  | {
      mode: "grammar_qa";
      question: string;
      apiKey?: string;
      grade?: number;
    };

async function runTutorInteraction(
  apiKey: string,
  promptInput: string,
  schema: Record<string, unknown>,
  grade?: number
): Promise<string | null> {
  const systemInstruction = TUTOR_SYSTEM_INSTRUCTION + tutorRulesForGrade(grade);
  const client = createGeminiClient(apiKey);
  return generateStructuredJson(client, {
    systemInstruction,
    input: promptInput,
    schema,
    maxOutputTokens: 1600,
  });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body = (await req.json()) as TutorRequestBody;
    const apiKey = resolveGeminiApiKey(req, body.apiKey);
    const grade = normalizeGrade(body.grade);
    const who = learnerLabel(grade);

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Chưa cấu hình GEMINI_API_KEY. Hãy thiết lập trên Vercel hoặc nhập khóa cá nhân trong mục Sổ Tay & Cấp Độ -> Cài đặt (nhớ bấm nút 'Lưu Key') nhé!",
          missingApiKey: true,
        },
        { status: 401 }
      );
    }

    if (body.mode === "sentence_check") {
      const targetWord = body.targetWord?.trim() ?? "";
      const sentence = body.sentence?.trim() ?? "";
      if (!targetWord || !sentence || sentence.length > 280) {
        return NextResponse.json(
          {
            error:
              "Vui lòng nhập câu tiếng Anh của em (tối đa 280 ký tự) có chứa từ đang luyện.",
          },
          { status: 400 }
        );
      }

      const rawOutput = await runTutorInteraction(
        apiKey,
        `Từ vựng mục tiêu: "${targetWord}".\nCâu do ${who} tự đặt: "${sentence}".\nHãy chấm điểm (1-10), kiểm tra xem học sinh đã dùng đúng từ mục tiêu và đúng ngữ pháp chưa, sửa câu chuẩn xác và gợi ý thêm 1 câu tự nhiên hơn.`,
        SENTENCE_CHECK_SCHEMA,
        grade
      );

      const result = parseJsonSafe<SentenceCheckResult>(rawOutput);
      return NextResponse.json({ result });
    }

    if (body.mode === "gratitude") {
      const text = body.text?.trim() ?? "";
      if (!text || text.length > 400) {
        return NextResponse.json(
          { error: "Em viết 1–3 câu tiếng Anh (tối đa 400 ký tự) nhé." },
          { status: 400 }
        );
      }
      const rawOutput = await runTutorInteraction(
        apiKey,
        `Đây là nhật ký biết ơn của ${who}, viết bằng tiếng Anh: "${text}".
Đây KHÔNG phải bài kiểm tra: không chấm điểm, không chê.
- correctedText: viết lại đoạn văn đúng ngữ pháp và chính tả, giữ nguyên ý và giọng của bé, chỉ sửa tối thiểu. Nếu đã đúng thì chép lại y nguyên.
- hasMistakes: có lỗi cần sửa hay không.
- praiseVi: 1 câu tiếng Việt ấm áp, khen cụ thể điều bé biết ơn (ví dụ khen tấm lòng với người thân).
- tipVi: nếu có lỗi, giải thích ngắn gọn 1 lỗi quan trọng nhất bằng tiếng Việt; nếu không có lỗi, gợi ý 1 từ hay để lần sau dùng.
Nếu nội dung không phải tiếng Anh hoặc không phù hợp, vẫn trả lời nhẹ nhàng, gợi ý bé viết "Today I am thankful for ...".`,
        GRATITUDE_SCHEMA,
        grade
      );
      const result = parseJsonSafe<{
        correctedText: string;
        hasMistakes: boolean;
        praiseVi: string;
        tipVi: string;
      }>(rawOutput);
      return NextResponse.json({ result });
    }

    if (body.mode === "grammar_qa") {
      const question = body.question?.trim() ?? "";
      if (!question || question.length > 400) {
        return NextResponse.json(
          {
            error: "Vui lòng nhập câu hỏi ngữ pháp hoặc từ vựng (tối đa 400 ký tự).",
          },
          { status: 400 }
        );
      }

      const rawOutput = await runTutorInteraction(
        apiKey,
        `Câu hỏi của ${who}: "${question}". Hãy giải thích thật dễ hiểu kèm công thức ngắn gọn, ví dụ song ngữ và mẹo nhớ nhanh.`,
        GRAMMAR_QA_SCHEMA,
        grade
      );

      const reply = parseJsonSafe<GrammarChatReply>(rawOutput);
      return NextResponse.json({ reply });
    }

    return NextResponse.json(
      { error: "Chế độ yêu cầu không hợp lệ." },
      { status: 400 }
    );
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
