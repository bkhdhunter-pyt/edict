/**
 * Người học là ai: để AI giải thích đúng tầm tuổi (tiểu học lớp 3–5 hay THCS lớp 6–9).
 * Dùng được cả ở máy chủ (API route) lẫn trình duyệt.
 */

export function normalizeGrade(value: unknown): number | undefined {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 12 ? n : undefined;
}

export function isPrimaryGrade(grade?: number): boolean {
  return grade !== undefined && grade <= 5;
}

/**
 * Từ có lời giải đầy đủ nhưng viết cho học sinh cấp 2 (240 từ trên các đảo, từ tra trước đó)
 * → với bé tiểu học nên nhờ AI viết lại bản dễ hiểu hơn.
 */
export function needsKidVersion(
  entry: { isLite?: boolean; forPrimary?: boolean },
  grade?: number
): boolean {
  return isPrimaryGrade(grade) && !entry.isLite && !entry.forPrimary;
}

/** "học sinh lớp 3 (khoảng 8 tuổi)" hoặc "học sinh cấp 2" */
export function learnerLabel(grade?: number): string {
  if (grade === undefined) return "học sinh cấp 2";
  return `học sinh lớp ${grade} (khoảng ${grade + 5} tuổi)`;
}

/** Lời dặn thêm cho AI tra từ khi người học là bé tiểu học */
export function dictionaryRulesForGrade(grade?: number): string {
  if (!isPrimaryGrade(grade)) return "";
  return `
LƯU Ý QUAN TRỌNG — người học là ${learnerLabel(grade)}, mới học tiếng Anh. Hãy viết như đang nói chuyện với một bé tiểu học:
- meaningVi: nghĩa ngắn gọn nhất, từ ngữ quen thuộc với trẻ em.
- explanationVi: tối đa 2 câu ngắn, từ ngữ đơn giản, vui tươi; không dùng thuật ngữ khó (nếu cần nói từ loại thì giải thích bằng lời thường, ví dụ "từ chỉ con vật", "từ chỉ hành động").
- examples: đúng 2 câu tiếng Anh thật ngắn (khoảng 3–8 từ), chỉ dùng từ vựng đơn giản lớp ${grade}, thì hiện tại đơn hoặc "can"/"like"; chủ đề gia đình, trường lớp, con vật, đồ chơi, đồ ăn, màu sắc. Câu tiếng Việt dịch tự nhiên như trẻ em nói.
- synonyms, antonyms, wordFamily: mỗi mục tối đa 2 từ thật dễ; nếu không có từ dễ thì để mảng rỗng.
- mnemonicVi: 1 câu mẹo nhớ vui, gợi hình ảnh hoặc âm thanh mà bé dễ tưởng tượng.
- cefr: từ quen thuộc thì chọn "A1"/"A2"; từ khó hay chuyên ngành thì vẫn ghi đúng cấp độ thật và giữ nguyên từ đó, giải thích thật dễ hiểu.`;
}

/** Lời dặn thêm cho Gia Sư AI (chấm câu, hỏi ngữ pháp) khi người học là bé tiểu học */
export function tutorRulesForGrade(grade?: number): string {
  if (!isPrimaryGrade(grade)) return "";
  return `
LƯU Ý QUAN TRỌNG — người học là ${learnerLabel(grade)}, mới học tiếng Anh:
- Dùng câu thật ngắn, từ ngữ đơn giản, giọng vui tươi, khen ngợi nhiều; không dùng thuật ngữ ngữ pháp khó (nếu bắt buộc thì giải thích bằng lời thường).
- Khi chấm câu: chấm rộng rãi, khích lệ (câu đúng ý dù đơn giản vẫn được điểm cao); chỉ ra tối đa 1–2 lỗi quan trọng nhất; câu sửa và câu gợi ý phải ngắn, dễ hiểu ở trình độ lớp ${grade}.
- Khi giải đáp ngữ pháp: "công thức" viết thật đơn giản (ví dụ "I/You/We/They + like + ..."); ví dụ là câu ngắn 3–8 từ về gia đình, trường lớp, con vật, đồ chơi; mẹo nhớ vui, không nhắc tới bài kiểm tra THCS.
- Chỉ trả lời nội dung học tiếng Anh lành mạnh, phù hợp trẻ em.`;
}
