import type { CefrLevel, WordEntry } from "@/types/app";

/**
 * Dạng rút gọn cho kho từ lớn: [từ, từ loại, IPA (Anh-Anh), nghĩa tiếng Việt, câu ví dụ EN, câu ví dụ VI, IPA Anh-Mỹ (tuỳ chọn)]
 * Khi học sâu, app sẽ gọi AI để bổ sung đồng nghĩa, họ từ, mẹo nhớ.
 */
export type CompactWord = [
  word: string,
  partOfSpeech: string,
  ipaUk: string,
  meaningVi: string,
  exampleEn: string,
  exampleVi: string,
  ipaUs?: string,
];

const POS_MAP: Record<string, string> = {
  n: "noun",
  v: "verb",
  adj: "adjective",
  adv: "adverb",
  phr: "phrase",
  prep: "preposition",
};

export function expandCompactWords(
  list: CompactWord[],
  topicId: string,
  cefr: CefrLevel
): WordEntry[] {
  return list.map(([word, pos, ipaUk, meaningVi, exEn, exVi, ipaUs]) => ({
    word,
    ipaUk: `/${ipaUk}/`,
    ipaUs: `/${ipaUs ?? ipaUk}/`,
    partOfSpeech: POS_MAP[pos] ?? pos,
    meaningVi,
    explanationVi: "",
    cefr,
    examples: [{ en: exEn, vi: exVi }],
    synonyms: [],
    antonyms: [],
    wordFamily: [],
    mnemonicVi: "",
    topicId,
    isLite: true,
  }));
}

/** Dạng rút gọn cho tiểu học: thêm emoji minh hoạ ở đầu */
export type PrimaryWord = [
  emoji: string,
  word: string,
  partOfSpeech: string,
  ipaUk: string,
  meaningVi: string,
  exampleEn: string,
  exampleVi: string,
  ipaUs?: string,
];

export function expandPrimaryWords(
  list: PrimaryWord[],
  topicId: string
): WordEntry[] {
  return list.map(([emoji, ...rest]) => ({
    ...expandCompactWords([rest as CompactWord], topicId, "A1")[0],
    emoji,
  }));
}
