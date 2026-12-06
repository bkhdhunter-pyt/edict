import type { CefrLevel, IslandTopic } from "@/types/app";
import { expandCompactWords, type CompactWord } from "./compact";
import { GRADE_6_UNITS, GRADE_7_UNITS } from "./sgkGrade6_7";
import { GRADE_8_UNITS, GRADE_9_UNITS } from "./sgkGrade8_9";

/** [số Unit, tên Unit tiếng Anh, tên tiếng Việt, danh sách từ] */
export type SgkUnitData = [number, string, string, CompactWord[]];

const GRADE_CONFIG: Array<{
  grade: number;
  cefr: CefrLevel;
  color: IslandTopic["themeColor"];
  units: SgkUnitData[];
}> = [
  { grade: 6, cefr: "A1", color: "sky", units: GRADE_6_UNITS },
  { grade: 7, cefr: "A2", color: "emerald", units: GRADE_7_UNITS },
  { grade: 8, cefr: "A2", color: "violet", units: GRADE_8_UNITS },
  { grade: 9, cefr: "B1", color: "orange", units: GRADE_9_UNITS },
];

export const SGK_GRADES = GRADE_CONFIG.map((g) => g.grade);

/** Từ vựng theo chủ đề các Unit sách Tiếng Anh Global Success lớp 6–9 */
export const SGK_UNITS: IslandTopic[] = GRADE_CONFIG.flatMap(
  ({ grade, cefr, color, units }) =>
    units.map(([unitNo, nameEn, nameVi, words]) => {
      const id = `g${grade}-u${unitNo}`;
      return {
        id,
        nameVi: `Lớp ${grade} · Unit ${unitNo}: ${nameVi}`,
        nameEn,
        cefr,
        descriptionVi: `Từ vựng trọng tâm chủ đề "${nameEn}" (Tiếng Anh ${grade} Global Success).`,
        themeColor: color,
        iconName: "GraduationCap" as const,
        grade,
        unitNo,
        words: expandCompactWords(words, id, cefr),
      };
    })
);
