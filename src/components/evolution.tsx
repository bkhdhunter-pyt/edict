"use client";

import { createContext, useContext } from "react";

export interface EvolutionStage {
  index: number;
  minLevel: number;
  nameVi: string;
  /** Điều mới có ở dạng này */
  newFeatureVi: string;
  /** Tỉ lệ thân hình (cáo lớn dần) */
  scale: number;
}

/** Đổi dáng dày ở đầu, thưa dần về sau */
export const EVOLUTION_STAGES: EvolutionStage[] = [
  { index: 0, minLevel: 1, nameVi: "Cáo Con", newFeatureVi: "Chú cáo nhỏ vừa ra khơi", scale: 0.8 },
  { index: 1, minLevel: 5, nameVi: "Cáo Khăn Đỏ", newFeatureVi: "Khăn quàng đỏ", scale: 0.82 },
  { index: 2, minLevel: 10, nameVi: "Cáo Thiếu Niên", newFeatureVi: "Lớn hơn, đuôi xù bông", scale: 0.86 },
  { index: 3, minLevel: 15, nameVi: "Cáo Dũng Cảm", newFeatureVi: "Đai lưng thám hiểm", scale: 0.88 },
  { index: 4, minLevel: 20, nameVi: "Cáo Hiệp Sĩ", newFeatureVi: "Áo choàng xanh", scale: 0.9 },
  { index: 5, minLevel: 30, nameVi: "Cáo Chiến Binh", newFeatureVi: "Giáp vai bạc", scale: 0.92 },
  { index: 6, minLevel: 40, nameVi: "Cáo Thông Thái", newFeatureVi: "Cuốn sách phép bay lơ lửng", scale: 0.94 },
  { index: 7, minLevel: 50, nameVi: "Cáo Hộ Vệ Ánh Sáng", newFeatureVi: "Vầng hào quang vàng", scale: 0.95 },
  { index: 8, minLevel: 60, nameVi: "Cáo Hoàng Gia", newFeatureVi: "Áo choàng & giáp vàng hoàng gia", scale: 0.96 },
  { index: 9, minLevel: 70, nameVi: "Cáo Cánh Sao", newFeatureVi: "Đôi cánh sao", scale: 0.97 },
  { index: 10, minLevel: 80, nameVi: "Cáo Pháp Sư Ngân Hà", newFeatureVi: "Gậy phép ngôi sao", scale: 0.98 },
  { index: 11, minLevel: 100, nameVi: "Cáo Huyền Thoại", newFeatureVi: "Bộ lông vàng & hào quang cầu vồng", scale: 1 },
];

export function getEvolutionStage(level: number): EvolutionStage {
  let stage = EVOLUTION_STAGES[0];
  for (const s of EVOLUTION_STAGES) if (level >= s.minLevel) stage = s;
  return stage;
}

export function getNextEvolutionStage(level: number): EvolutionStage | null {
  return EVOLUTION_STAGES.find((s) => s.minLevel > level) ?? null;
}

/** Level của người đang học, để Cáo Sao ở mọi nơi hiển thị đúng dáng */
export const LevelContext = createContext<number>(1);

export function useLearnerLevel(): number {
  return useContext(LevelContext);
}
