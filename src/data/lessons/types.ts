/**
 * Bài học theo Unit (sách Global Success lớp 3–5).
 * Mỗi Unit có 3 phần giống giáo trình: Từ vựng (lấy từ bộ từ của Unit), Mẫu câu và Phát âm.
 * Nội dung tự soạn, chỉ bám theo chủ điểm của chương trình.
 */

/** [câu hỏi/câu nói EN, câu đáp EN, nghĩa câu hỏi VI, nghĩa câu đáp VI, câu đáp SAI để làm đáp án nhiễu] */
export type Dialogue = [qEn: string, aEn: string, qVi: string, aVi: string, wrongA: string];

/** [công thức, giải thích tiếng Việt] */
export type Pattern = [formula: string, noteVi: string];

export type SoundKind = "phonics" | "stress" | "rhythm" | "intonation";

/** [nhãn nhóm (vd "b /b/", "Nhấn âm 1"), các từ/câu thuộc nhóm] */
export type SoundGroup = [label: string, items: string[]];

export interface UnitLesson {
  /** Số Unit */
  u: number;
  grammar: {
    title: string;
    patterns: Pattern[];
    dialogues: Dialogue[];
  };
  sound: {
    kind: SoundKind;
    title: string;
    tip: string;
    groups: SoundGroup[];
  };
}

/** [câu tiếng Anh, nghĩa tiếng Việt] */
export type ReadingLine = [en: string, vi: string];

/** [câu hỏi, đáp án đúng, ...các đáp án sai] */
export type ReadingQuestion = [question: string, answer: string, ...wrong: string[]];

/** Bài đọc ngắn của mỗi Unit (tự soạn theo chủ điểm) */
export interface ReadingPassage {
  title: string;
  lines: ReadingLine[];
  questions: ReadingQuestion[];
}

export const SOUND_KIND_LABEL: Record<SoundKind, string> = {
  phonics: "Phát âm (Phonics)",
  stress: "Trọng âm (Stress)",
  rhythm: "Nhịp điệu (Rhythm)",
  intonation: "Ngữ điệu (Intonation)",
};
