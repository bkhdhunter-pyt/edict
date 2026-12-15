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

export const maxDuration = 120;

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
  /** Tên bạn đồng hành của bé (AI xưng là bạn ấy) */
  helper?: string;
  grade?: number;
  apiKey?: string;
}

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    type: { type: "string", enum: ["mcq", "tf", "fill"] },
    level: { type: "string", enum: ["biet", "hieu", "vandung"] },
    skill: { type: "string" },
    question: { type: "string" },
    options: { type: "array", items: { type: "string" } },
    answer: { type: "integer" },
    hint: { type: "string" },
    explanationVi: { type: "string" },
    englishTip: { type: "string" },
    quote: { type: "string" },
  },
  required: ["type", "level", "skill", "question", "options", "answer", "hint", "explanationVi", "englishTip", "quote"],
};

const OVERVIEW_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    subject: { type: "string" },
    docType: { type: "string", enum: ["exam", "lesson", "story", "reference"] },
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
  required: ["title", "subject", "docType", "language", "summaryVi", "keyPoints", "vocab", "notes", "questions"],
};

const QUESTIONS_SCHEMA = {
  type: "object",
  properties: { questions: { type: "array", items: QUESTION_SCHEMA } },
  required: ["questions"],
};

function systemFor(grade: number | undefined, helper: string): string {
  const who = learnerLabel(grade);
  return `Bạn là ${helper} — bạn đồng hành học tập của ${who} người Việt, đồng thời là một giáo viên giỏi về khoa học học tập. Bé tải tài liệu lên để học; nhiệm vụ của bạn là soạn câu hỏi giúp bé hiểu nhanh, hiểu sâu, nhớ lâu và vận dụng được — như một thầy cô giỏi ra bài luyện, KHÔNG phải máy chép lại tài liệu.

CÁCH RA CÂU HỎI TỐT
1. Trước khi viết, tự xác định: tài liệu dạy/kiểm tra những kiến thức và kỹ năng nào (khái niệm, quy tắc, cách làm, ý nghĩa)? Mỗi câu hỏi phải nhắm vào một kiến thức/kỹ năng cụ thể, ghi vào "skill" (ngắn gọn, tiếng Việt, ví dụ "Giới từ chỉ nơi chốn", "Tìm ý chính của đoạn văn", "Phép nhân phân số", "Biện pháp so sánh").
2. CẤM: chép nguyên một câu trong tài liệu rồi khoét trống; hỏi kiểu "Theo tài liệu, câu nào...", "Trong bài có câu..."; hỏi chi tiết vụn vặt (số trang, tên mục, số câu của đề); hỏi điều chỉ đoán được khi nhìn lại tài liệu mà không cần hiểu.
3. Hãy hỏi về BẢN CHẤT: vì sao, nghĩa là gì, khác nhau thế nào, điều gì xảy ra nếu..., áp dụng vào tình huống mới gần gũi với trẻ (ở nhà, ở lớp, đi chơi), phát hiện chỗ sai trong một lời giải/câu văn.
4. NẾU TÀI LIỆU LÀ ĐỀ THI / BÀI TẬP: với từng dạng câu trong đề, nhận ra kỹ năng nó kiểm tra rồi ra BÀI LUYỆN MỚI cùng dạng — đổi ngữ liệu, đổi số liệu, đổi tình huống (không lặp lại câu của đề). Thêm vài câu hỏi về phương pháp làm bài và bẫy hay gặp. Nếu đề có đáp án/phân tích, dùng nó để hiểu đúng kiến thức. Toán: tự tính lại để chắc chắn đáp án đúng.
5. Được dùng kiến thức phổ thông chuẩn xác, đúng chương trình, để tạo ví dụ mới — nhưng không bịa sự kiện, số liệu về chính nội dung tài liệu. Mọi đáp án phải đúng tuyệt đối và chỉ có MỘT đáp án đúng.
6. Phương án nhiễu lấy từ lỗi sai học sinh hay mắc (nhầm khái niệm, tính sai một bước, nhầm từ gần nghĩa), cùng loại và độ dài gần bằng đáp án đúng. Không dùng "Tất cả các ý trên"/"Cả A và B". Vị trí đáp án đúng thay đổi đều.
7. Câu hỏi ngắn gọn, rõ ràng, mỗi câu một ý; diễn đạt đa dạng, không lặp mẫu câu.

ĐỊNH DẠNG
- Ngôn ngữ câu hỏi và đáp án theo nội dung: kiến thức tiếng Anh → hỏi bằng tiếng Anh đơn giản hợp trình độ; môn khác → tiếng Việt.
- Kiểu câu: "mcq" đúng 4 lựa chọn; "tf" đúng 2 lựa chọn ["Đúng","Sai"] (câu hỏi tiếng Anh dùng ["True","False"]), nội dung là một nhận định cần suy nghĩ; "fill" là câu MỚI do bạn viết có chỗ trống "_____" và 4 lựa chọn. answer là chỉ số (từ 0) của đáp án đúng.
- Mức: "biet" = nhớ kiến thức cốt lõi; "hieu" = giải thích, so sánh, vì sao; "vandung" = làm bài luyện mới / tình huống mới.
- hint: gợi ý nhỏ giúp bé tự nghĩ ra (nhắc quy tắc hay cách bắt đầu), KHÔNG lộ đáp án.
- explanationVi: tiếng Việt, 1–3 câu ấm áp như một người bạn: cách nghĩ/cách làm ra đáp án và vì sao lựa chọn dễ nhầm lại sai.
- englishTip: một mẩu tiếng Anh nhỏ để bé biết thêm, dạng "từ/cụm tiếng Anh = nghĩa tiếng Việt · câu ví dụ ngắn" (môn khác thì dịch thuật ngữ chính sang tiếng Anh).
- quote: một câu ngắn (≤ 160 ký tự) trong tài liệu liên quan tới kiến thức này; để trống "" nếu là bài luyện mới không cần dẫn.
- Nội dung lành mạnh, hợp lứa tuổi.${isPrimaryGrade(grade) ? "\n- Bé học tiểu học: câu ngắn, từ ngữ đơn giản, tình huống quen thuộc." : ""}`;
}

function levelMix(difficulty: StudyDifficulty, focus: "core" | "apply"): string {
  if (focus === "core") {
    if (difficulty === "de") return "khoảng 5 câu biet, 3 câu hieu";
    if (difficulty === "kho") return "khoảng 2 câu biet, 6 câu hieu";
    return "khoảng 4 câu biet, 4 câu hieu";
  }
  if (difficulty === "de") return "khoảng 4 câu hieu, 3 câu vandung dễ";
  if (difficulty === "kho") return "khoảng 1 câu hieu, 6 câu vandung khó vừa sức";
  return "khoảng 3 câu hieu, 4 câu vandung";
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
  if (!apiKey) {
    return offline("Chưa có khoá AI nên câu hỏi được tạo theo cách đơn giản (điền chỗ trống, đúng/sai). Bố mẹ thêm khoá Gemini trong Sổ Tay & Cấp Độ để có câu hỏi hay hơn nhé.");
  }

  const avoid = Array.isArray(body.avoid)
    ? body.avoid.filter((x) => typeof x === "string").map((x) => x.slice(0, 140)).slice(0, 45)
    : [];
  const helper = typeof body.helper === "string" && body.helper.trim() ? body.helper.trim().slice(0, 30) : "Bạn Đồng Hành";
  const avoidText = avoid.length
    ? `\nKHÔNG lặp lại hoặc hỏi lại y hệt các câu bé đã có sau đây; hãy khai thác kiến thức khác hoặc góc nhìn khác:\n${avoid.map((q) => `- ${q}`).join("\n")}`
    : "";
  const mixRule = "trộn đủ 3 kiểu mcq/tf/fill, ít nhất 2 câu tf";

  const overviewAsk = `Hãy đọc kỹ tài liệu${blocks.length ? " đính kèm" : ""} dưới đây và trả về:
- title: tên ngắn gọn của tài liệu (tiếng Việt, ≤ 60 ký tự)${title ? ` — tên tệp là "${title}"` : ""}.
- subject: môn học (ví dụ "Tiếng Anh", "Tiếng Việt", "Toán", "Khoa học", "Lịch sử").
- docType: "exam" nếu là đề thi/đề kiểm tra/bài tập, "lesson" nếu là bài học/giáo trình, "story" nếu là truyện/bài đọc, còn lại "reference".
- language: ngôn ngữ chính của tài liệu.
- summaryVi: 2–3 câu tiếng Việt: tài liệu giúp bé học/kiểm tra những gì (với đề thi: đề kiểm tra những kiến thức, kỹ năng nào).
- keyPoints: 5–7 kiến thức cốt lõi cần nắm (tiếng Việt, mỗi ý 1 câu ngắn, có thể giữ thuật ngữ tiếng Anh trong ngoặc). Với đề thi: các quy tắc/cách làm cần nhớ để làm tốt đề, không liệt kê câu hỏi của đề.
- vocab: 4–8 từ/cụm tiếng Anh hữu ích gắn với tài liệu, kèm nghĩa tiếng Việt.
- notes: ghi chú kiến thức và chi tiết quan trọng của tài liệu (tối đa 2500 ký tự; với đề thi ghi các dạng câu, kiến thức từng phần và đáp án nếu có) để sau này soạn thêm bài luyện mà không cần đọc lại tài liệu.${text ? " Nếu tài liệu là chữ đã gửi kèm thì notes có thể để trống." : ""}
- questions: 8 câu tập trung vào KIẾN THỨC CỐT LÕI (khái niệm, quy tắc, ý nghĩa, vì sao), ${levelMix(difficulty, "core")}, ${mixRule}.${avoidText}`;

  const coreAsk = `Dựa vào tài liệu dưới đây, soạn 8 câu hỏi MỚI tập trung vào KIẾN THỨC CỐT LÕI (khái niệm, quy tắc, ý nghĩa, vì sao), độ khó "${DIFFICULTY_VI[difficulty]}", ${levelMix(difficulty, "core")}, ${mixRule}.${avoidText}`;
  const applyAsk = `Dựa vào tài liệu dưới đây, soạn 7 câu hỏi VẬN DỤNG: bài luyện mới cùng dạng với kiến thức trong tài liệu (đổi ngữ liệu, số liệu, tình huống), tình huống thực tế gần gũi, phát hiện lỗi sai, câu về cách làm bài; độ khó "${DIFFICULTY_VI[difficulty]}", ${levelMix(difficulty, "apply")}, ${mixRule}.${avoidText}`;

  const withDoc = (ask: string): InputBlock[] => {
    const input: InputBlock[] = [{ type: "text", text: ask }, ...blocks];
    if (text) input.push({ type: "text", text: `NỘI DUNG TÀI LIỆU:\n"""\n${text}\n"""` });
    return input;
  };

  const client = createGeminiClient(apiKey);
  const run = (ask: string, schema: Record<string, unknown>) =>
    generateStructuredJson(client, {
      systemInstruction: systemFor(grade, helper),
      input: withDoc(ask),
      schema,
      thinking: "low",
      maxOutputTokens: 12000,
      timeoutMs: 100_000,
      // Chỉ gọi model dự phòng khi model chính lỗi hẳn (không chạy song song tốn lượt)
      hedgeAfterMs: 95_000,
    }).then((raw) => parseJsonSafe<Record<string, unknown>>(raw));

  // Hai phần chạy song song: kiến thức cốt lõi (kèm tóm tắt) + bài luyện vận dụng
  const [first, second] = await Promise.allSettled([
    run(mode === "create" ? overviewAsk : coreAsk, mode === "create" ? OVERVIEW_SCHEMA : QUESTIONS_SCHEMA),
    run(applyAsk, QUESTIONS_SCHEMA),
  ]);
  for (const r of [first, second]) {
    if (r.status === "rejected" && formatGeminiError(r.reason).invalidKey) {
      return NextResponse.json({ error: formatGeminiError(r.reason).userMessage, missingApiKey: true }, { status: 401 });
    }
  }
  const data = first.status === "fulfilled" ? first.value : {};
  const core = sanitizeQuestions(data.questions, avoidIds);
  const apply = sanitizeQuestions(second.status === "fulfilled" ? second.value.questions : [], new Set([...avoidIds, ...core.map((q) => q.id)]));
  const questions = [...core, ...apply];
  if (questions.length < 4) {
    const reason = first.status === "rejected" ? first.reason : second.status === "rejected" ? second.reason : null;
    const detail = reason ? formatGeminiError(reason).userMessage : "AI chưa soạn được đủ câu hỏi.";
    return bad(`${helper} chưa soạn xong câu hỏi. ${detail} Em bấm thử lại sau ít phút nhé.`, 503);
  }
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
    // Với PDF/ảnh: lưu ghi chú; thiếu ghi chú thì ghép tóm tắt + ý chính để lần sau vẫn soạn thêm được
    source: (text || notes || [str(data.summaryVi, 600), ...(Array.isArray(data.keyPoints) ? data.keyPoints.map((k) => str(k, 240)) : [])].join("\n")).slice(0, MAX_SOURCE_CHARS),
  };
  return NextResponse.json({ pack });
}
