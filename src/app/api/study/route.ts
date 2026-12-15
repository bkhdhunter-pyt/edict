import { inflateRawSync } from "node:zlib";
import { NextResponse, type NextRequest } from "next/server";
import { learnerLabel, normalizeGrade, isPrimaryGrade } from "@/lib/audience";
import {
  createGeminiClient,
  formatGeminiError,
  generateStructuredJson,
  parseJsonSafe,
  resolveGeminiApiKey,
  type InputBlock,
} from "@/lib/geminiServer";
import {
  DIFFICULTY_VI,
  MAX_SOURCE_CHARS,
  PACK_SIZE,
  detectLanguage,
  docxXmlToText,
  offlinePack,
  sanitizeQuestions,
  type StudyDifficulty,
  type StudyPack,
} from "@/lib/studyQuiz";

export const maxDuration = 60;

/** Tổng dung lượng base64 tối đa (Vercel giới hạn thân yêu cầu ~4,5 MB) */
const MAX_BASE64 = 4_400_000;
const MAX_FILES = 5;

interface UploadFile {
  name?: string;
  mime?: string;
  data?: string;
}

interface StudyBody {
  mode?: "create" | "more";
  title?: string;
  text?: string;
  files?: UploadFile[];
  /** Nội dung đã lưu (mode "more") */
  source?: string;
  /** Câu hỏi đã có, để AI không lặp lại */
  avoid?: string[];
  avoidIds?: string[];
  difficulty?: StudyDifficulty;
  offline?: boolean;
  grade?: number;
  apiKey?: string;
}

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    type: { type: "string", enum: ["mcq", "tf", "fill"] },
    level: { type: "string", enum: ["biet", "hieu", "vandung"] },
    question: { type: "string" },
    options: { type: "array", items: { type: "string" } },
    answer: { type: "integer" },
    explanationVi: { type: "string" },
    englishTip: { type: "string" },
    quote: { type: "string" },
  },
  required: ["type", "level", "question", "options", "answer", "explanationVi", "englishTip", "quote"],
};

const CREATE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    subject: { type: "string" },
    language: { type: "string", enum: ["vi", "en", "mixed"] },
    summaryVi: { type: "string" },
    keyPoints: { type: "array", items: { type: "string" } },
    vocab: {
      type: "array",
      items: { type: "object", properties: { en: { type: "string" }, vi: { type: "string" } }, required: ["en", "vi"] },
    },
    notes: { type: "string" },
    questions: { type: "array", items: QUESTION_SCHEMA },
  },
  required: ["title", "subject", "language", "summaryVi", "keyPoints", "vocab", "notes", "questions"],
};

const MORE_SCHEMA = {
  type: "object",
  properties: { questions: { type: "array", items: QUESTION_SCHEMA } },
  required: ["questions"],
};

function systemFor(grade?: number): string {
  const who = learnerLabel(grade);
  return `Bạn là Cô Cú Thông Thái — giáo viên giỏi về khoa học học tập, giúp ${who} người Việt học bài từ tài liệu bé tải lên: hiểu nhanh, hiểu sâu, nhớ lâu mà vẫn thấy vui.
Nguyên tắc:
- CHỈ dựa vào nội dung tài liệu. Không bịa dữ kiện, số liệu hay trích dẫn. Câu nào không có căn cứ trong tài liệu thì không hỏi.
- Ưu tiên ý quan trọng, nguyên lý, quan hệ nguyên nhân – kết quả, điểm dễ nhầm; tránh hỏi chi tiết vụn vặt.
- Ngôn ngữ câu hỏi và đáp án theo ngôn ngữ của tài liệu: tài liệu tiếng Anh → hỏi bằng tiếng Anh (đơn giản, hợp trình độ); tài liệu tiếng Việt → hỏi bằng tiếng Việt.
- explanationVi: luôn bằng tiếng Việt, 1–3 câu ấm áp, nói vì sao đáp án đúng và vì sao lựa chọn dễ nhầm lại sai.
- englishTip: một mẩu tiếng Anh nhỏ liên quan tới câu hỏi để bé biết thêm, dạng "từ/cụm tiếng Anh = nghĩa tiếng Việt" kèm ví dụ ngắn nếu hợp (ví dụ "reduce = giảm bớt · We reduce plastic waste."). Tài liệu tiếng Anh thì chọn từ khoá trong câu; tài liệu tiếng Việt thì dịch thuật ngữ chính sang tiếng Anh.
- quote: trích nguyên văn một câu ngắn (≤ 160 ký tự) trong tài liệu làm bằng chứng cho đáp án.
- Kiểu câu: "mcq" có đúng 4 lựa chọn; "tf" có đúng 2 lựa chọn ["Đúng","Sai"] (tài liệu tiếng Anh dùng ["True","False"]); "fill" là câu có chỗ trống "_____" và 4 lựa chọn. answer là chỉ số (bắt đầu từ 0) của đáp án đúng; vị trí đáp án đúng thay đổi đều.
- Mức độ: "biet" = nhớ thông tin; "hieu" = giải thích, so sánh, vì sao; "vandung" = áp dụng vào tình huống mới gần gũi với trẻ em, hoặc phát hiện chỗ sai.
- Phương án nhiễu hợp lý, cùng loại với đáp án đúng; không dùng "Tất cả các ý trên"/"Cả A và B".
- Nếu tài liệu là đề thi có sẵn câu hỏi, có thể kiểm tra lại cùng kiến thức nhưng diễn đạt lại, đổi tình huống — không chép y nguyên.
- Nội dung lành mạnh, hợp lứa tuổi.${
    isPrimaryGrade(grade) ? "\n- Bé học tiểu học: câu ngắn, từ ngữ đơn giản, tình huống quen thuộc." : ""
  }`;
}

function levelMix(difficulty: StudyDifficulty): string {
  if (difficulty === "de") return "khoảng 60% biet, 30% hieu, 10% vandung";
  if (difficulty === "kho") return "khoảng 20% biet, 40% hieu, 40% vandung";
  return "khoảng 40% biet, 40% hieu, 20% vandung";
}

/* ---------- Đọc tệp .docx bằng zlib (không cần thư viện) ---------- */

function unzipEntry(buf: Buffer, wanted: string): Buffer | null {
  // Tìm "End of central directory" từ cuối tệp
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66_000); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count && p + 46 <= buf.length; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) return null;
    const method = buf.readUInt16LE(p + 10);
    const compSize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString("utf8");
    if (name === wanted) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + compSize);
      if (method === 0) return Buffer.from(data);
      if (method === 8) return inflateRawSync(data, { maxOutputLength: 20_000_000 });
      return null;
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  return null;
}

function isDocx(f: UploadFile): boolean {
  return /\.docx$/i.test(f.name ?? "") || (f.mime ?? "").includes("wordprocessingml");
}
function isText(f: UploadFile): boolean {
  return /^text\//.test(f.mime ?? "") || /\.(txt|md|csv)$/i.test(f.name ?? "");
}
function isPdf(f: UploadFile): boolean {
  return f.mime === "application/pdf" || /\.pdf$/i.test(f.name ?? "");
}
function isImage(f: UploadFile): boolean {
  return /^image\/(png|jpe?g|webp|heic|heif|gif|bmp)$/i.test(f.mime ?? "");
}

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: StudyBody;
  try {
    body = (await req.json()) as StudyBody;
  } catch {
    return bad("Tài liệu quá lớn hoặc không đọc được. Em chọn tệp dưới 3 MB nhé.", 413);
  }
  const grade = normalizeGrade(body.grade);
  const mode = body.mode === "more" ? "more" : "create";
  const difficulty: StudyDifficulty = body.difficulty === "de" || body.difficulty === "kho" ? body.difficulty : "vua";
  const seed = `${Date.now()}:${Math.random()}`;

  /* ----- Gom nội dung: chữ (dán / txt / docx) và khối tài liệu (PDF / ảnh) ----- */
  const texts: string[] = [];
  const blocks: InputBlock[] = [];
  let title = typeof body.title === "string" ? body.title.trim().slice(0, 80) : "";

  if (mode === "more") {
    const source = typeof body.source === "string" ? body.source.slice(0, MAX_SOURCE_CHARS) : "";
    if (source.trim().length < 40) return bad("Không còn nội dung tài liệu để tạo câu hỏi mới. Em tải lại tài liệu nhé.");
    texts.push(source);
  } else {
    if (typeof body.text === "string" && body.text.trim()) texts.push(body.text.slice(0, MAX_SOURCE_CHARS));
    const files = Array.isArray(body.files) ? body.files.slice(0, MAX_FILES) : [];
    const total = files.reduce((s, f) => s + (typeof f.data === "string" ? f.data.length : 0), 0);
    if (total > MAX_BASE64) return bad("Tài liệu quá lớn. Em chọn tệp nhỏ hơn 3 MB (hoặc ít trang ảnh hơn) nhé.", 413);
    for (const f of files) {
      if (typeof f.data !== "string" || !f.data) continue;
      if (!title && f.name) title = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 80);
      const buf = Buffer.from(f.data, "base64");
      if (isDocx(f)) {
        const xml = unzipEntry(buf, "word/document.xml");
        if (!xml) return bad(`Không đọc được tệp Word "${f.name ?? ""}". Em thử lưu lại dạng .docx hoặc PDF nhé.`);
        texts.push(docxXmlToText(xml.toString("utf8")));
      } else if (isText(f)) {
        texts.push(buf.toString("utf8"));
      } else if (isPdf(f)) {
        blocks.push({ type: "document", data: f.data, mime_type: "application/pdf" });
      } else if (isImage(f)) {
        blocks.push({ type: "image", data: f.data, mime_type: (f.mime ?? "image/jpeg").toLowerCase() });
      } else {
        return bad(`Chưa hỗ trợ loại tệp "${f.name ?? ""}". Em dùng PDF, Word (.docx), ảnh chụp hoặc tệp chữ (.txt) nhé.`);
      }
    }
  }

  const text = texts.join("\n\n").slice(0, MAX_SOURCE_CHARS);
  if (text.trim().length < 80 && blocks.length === 0) {
    return bad("Tài liệu hơi ngắn. Em dán hoặc tải lên một đoạn dài hơn (ít nhất vài câu) nhé.");
  }
  const avoidIds = new Set(Array.isArray(body.avoidIds) ? body.avoidIds.filter((x) => typeof x === "string").slice(0, 300) : []);

  const offline = (notice: string): NextResponse => {
    if (text.trim().length < 80) {
      return bad(`${notice} PDF và ảnh cần có AI mới đọc được. Em thử lại sau, hoặc dán chữ / tải tệp Word nhé.`, 503);
    }
    const pack = offlinePack(text, title, seed, avoidIds);
    if (pack.questions.length < 3) return bad("Tài liệu chưa đủ câu để tạo câu hỏi. Em thử tài liệu dài hơn nhé.");
    return NextResponse.json({ pack, notice });
  };

  const apiKey = resolveGeminiApiKey(req, body.apiKey);
  if (!apiKey || body.offline === true) {
    return offline("Chưa có khoá AI nên câu hỏi được tạo theo cách đơn giản (điền chỗ trống, đúng/sai).");
  }

  const avoid = Array.isArray(body.avoid)
    ? body.avoid.filter((x) => typeof x === "string").map((x) => x.slice(0, 140)).slice(0, 45)
    : [];
  const ask =
    mode === "create"
      ? `Hãy đọc tài liệu${blocks.length ? " đính kèm" : ""} dưới đây và tạo:
- title: tên ngắn gọn của tài liệu (tiếng Việt, ≤ 60 ký tự)${title ? ` — tên tệp là "${title}"` : ""}.
- subject: môn học (ví dụ "Tiếng Anh", "Tiếng Việt", "Khoa học", "Lịch sử", "Toán").
- language: ngôn ngữ chính của tài liệu.
- summaryVi: tóm tắt 2–3 câu tiếng Việt: tài liệu muốn truyền tải điều gì.
- keyPoints: 5–7 ý chính cần nhớ (tiếng Việt, mỗi ý 1 câu ngắn, có thể giữ thuật ngữ tiếng Anh trong ngoặc).
- vocab: 4–8 từ/cụm tiếng Anh hữu ích gắn với tài liệu, kèm nghĩa tiếng Việt.
- notes: ghi chú các ý chính và chi tiết quan trọng của tài liệu (tối đa 2500 ký tự, giữ nguyên số liệu, tên riêng, định nghĩa) để sau này tạo thêm câu hỏi mà không cần đọc lại tài liệu.${text ? " Nếu tài liệu là chữ đã gửi kèm thì notes có thể để trống." : ""}
- questions: ${PACK_SIZE} câu hỏi, độ khó "${DIFFICULTY_VI[difficulty]}" (${levelMix(difficulty)}), trộn đủ 3 kiểu mcq/tf/fill (ít nhất 3 câu tf).`
      : `Đây là nội dung tài liệu em đang học. Hãy tạo ${PACK_SIZE} câu hỏi MỚI, độ khó "${DIFFICULTY_VI[difficulty]}" (${levelMix(difficulty)}), trộn đủ 3 kiểu mcq/tf/fill.
Không lặp lại hoặc hỏi lại y hệt các câu đã có sau đây; hãy khai thác ý khác hoặc góc nhìn khác (so sánh, vì sao, tình huống):
${avoid.map((q) => `- ${q}`).join("\n") || "- (chưa có)"}`;

  const input: InputBlock[] = [{ type: "text", text: ask }, ...blocks];
  if (text) input.push({ type: "text", text: `NỘI DUNG TÀI LIỆU:\n"""\n${text}\n"""` });

  try {
    const client = createGeminiClient(apiKey);
    const raw = await generateStructuredJson(client, {
      systemInstruction: systemFor(grade),
      input,
      schema: mode === "create" ? CREATE_SCHEMA : MORE_SCHEMA,
      maxOutputTokens: 9000,
      timeoutMs: 52_000,
      hedgeAfterMs: 24_000,
    });
    const data = parseJsonSafe<Record<string, unknown>>(raw);
    const questions = sanitizeQuestions(data.questions, avoidIds);
    if (questions.length < 3) throw new Error("AI chưa tạo được đủ câu hỏi.");
    if (mode === "more") {
      return NextResponse.json({ pack: { questions } satisfies Partial<StudyPack> });
    }
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    const notes = str(data.notes, 3000);
    const lang = data.language === "en" || data.language === "vi" || data.language === "mixed" ? data.language : detectLanguage(text || notes);
    const pack: StudyPack = {
      title: str(data.title, 80) || title || "Tài liệu của em",
      subject: str(data.subject, 40) || "Bài học",
      language: lang,
      summaryVi: str(data.summaryVi, 600),
      keyPoints: (Array.isArray(data.keyPoints) ? data.keyPoints : []).map((k) => str(k, 240)).filter(Boolean).slice(0, 8),
      vocab: (Array.isArray(data.vocab) ? data.vocab : [])
        .map((v) => ({ en: str((v as Record<string, unknown>).en, 60), vi: str((v as Record<string, unknown>).vi, 80) }))
        .filter((v) => v.en && v.vi)
        .slice(0, 8),
      questions,
      source: (text ? text : notes).slice(0, MAX_SOURCE_CHARS),
    };
    return NextResponse.json({ pack });
  } catch (err) {
    const formatted = formatGeminiError(err);
    if (formatted.invalidKey) {
      return NextResponse.json({ error: formatted.userMessage, missingApiKey: true }, { status: 401 });
    }
    // AI bận hoặc lỗi: vẫn cho bé học bằng bộ câu hỏi đơn giản nếu có chữ
    return offline("AI đang bận nên tạm tạo câu hỏi theo cách đơn giản. Lát nữa em bấm \"Tạo câu hỏi mới\" để có câu hay hơn nhé.");
  }
}
