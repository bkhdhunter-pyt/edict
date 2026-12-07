import type { IslandTopic } from "@/types/app";
import { SGK_UNITS } from "@/data/sgkUnits";
import { GRADE_3_LESSONS } from "./grade3";
import { GRADE_4_LESSONS } from "./grade4";
import { GRADE_5_LESSONS } from "./grade5";
import { READING_3 } from "./reading3";
import { READING_4 } from "./reading4";
import { READING_5 } from "./reading5";
import type { ReadingPassage, UnitLesson } from "./types";

export * from "./types";

/** Các lớp đã có bài học đầy đủ */
export const LESSON_GRADES = [3, 4, 5] as const;

const BY_GRADE: Record<number, UnitLesson[]> = {
  3: GRADE_3_LESSONS,
  4: GRADE_4_LESSONS,
  5: GRADE_5_LESSONS,
};

export interface LessonUnit {
  /** g3-u1 — trùng với mã bộ từ của Đảo Từ Vựng */
  id: string;
  grade: number;
  unitNo: number;
  deck: IslandTopic;
  lesson: UnitLesson;
  reading?: ReadingPassage;
}

const READING_BY_GRADE: Record<number, Record<number, ReadingPassage>> = {
  3: READING_3,
  4: READING_4,
  5: READING_5,
};

const CACHE = new Map<number, LessonUnit[]>();

export function getLessonUnits(grade: number): LessonUnit[] {
  const cached = CACHE.get(grade);
  if (cached) return cached;
  const lessons = BY_GRADE[grade] ?? [];
  const units = lessons
    .map((lesson): LessonUnit | null => {
      const id = `g${grade}-u${lesson.u}`;
      const deck = SGK_UNITS.find((d) => d.id === id);
      const reading: ReadingPassage | undefined = READING_BY_GRADE[grade]?.[lesson.u];
      return deck ? { id, grade, unitNo: lesson.u, deck, lesson, reading } : null;
    })
    .filter((x): x is LessonUnit => x !== null);
  CACHE.set(grade, units);
  return units;
}

export function findLessonUnit(id: string): LessonUnit | undefined {
  const m = /^g(\d+)-u(\d+)$/.exec(id);
  if (!m) return undefined;
  return getLessonUnits(Number(m[1])).find((u) => u.unitNo === Number(m[2]));
}

/** Lớp gần nhất có bài học cho bé (lớp 6+ dùng bài lớp 5 để ôn) */
export function lessonGradeFor(grade?: number): number {
  if (!grade || grade <= 3) return 3;
  return grade >= 5 ? 5 : grade;
}
