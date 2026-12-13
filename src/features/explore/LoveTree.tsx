"use client";

import React, { useMemo } from "react";
import { SEASON_VI, TREE_STAGES, seasonOf, treeStageIndex, type Season } from "@/data/kindness";

const LEAF_COLORS: Record<Season, string[]> = {
  spring: ["#86efac", "#4ade80", "#bbf7d0"],
  summer: ["#22c55e", "#16a34a", "#4ade80"],
  autumn: ["#f59e0b", "#f97316", "#facc15", "#84cc16"],
  winter: ["#4ade80", "#22c55e", "#a7f3d0"],
};

/** Vị trí lá cố định (tạo một lần) trong vòng tán cây */
function leafSpots(n: number): Array<{ x: number; y: number; r: number; c: number }> {
  const out: Array<{ x: number; y: number; r: number; c: number }> = [];
  let h = 12345;
  const rand = () => {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    return (h % 10000) / 10000;
  };
  for (let i = 0; i < n; i++) {
    // Rải lá theo hình tròn, lá sau xa tâm hơn để cây "lớn dần"
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * 78;
    out.push({ x: 160 + Math.cos(angle) * dist * 1.2, y: 118 + Math.sin(angle) * dist * 0.85, r: rand(), c: Math.floor(rand() * 4) });
  }
  return out;
}

const ALL_SPOTS = leafSpots(220);

export const LoveTree: React.FC<{ leaves: number; today: string }> = ({ leaves, today }) => {
  const season = seasonOf(today);
  const stage = treeStageIndex(leaves);
  const next = TREE_STAGES[stage + 1];
  const shown = Math.min(leaves, ALL_SPOTS.length);
  const trunkH = [0, 30, 55, 75, 90, 95, 100, 105][stage];
  const colors = LEAF_COLORS[season];
  const flowers = stage >= 5 || (season === "spring" && stage >= 3);
  const fruits = stage >= 6;

  const spots = useMemo(() => ALL_SPOTS.slice(0, shown), [shown]);
  // Khi cây còn nhỏ, gom lá sát thân cây
  const scale = stage <= 1 ? 0.25 : stage === 2 ? 0.5 : stage === 3 ? 0.75 : 1;

  return (
    <figure className="flex flex-col items-center">
      <svg viewBox="0 0 320 260" className="h-auto w-full max-w-sm" role="img" aria-label={`Cây Yêu Thương có ${leaves} chiếc lá`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={season === "winter" ? "#e0f2fe" : "#dbeafe"} />
            <stop offset="1" stopColor="#f0fdf4" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="320" height="260" rx="24" fill="url(#sky)" />
        <ellipse cx="160" cy="236" rx="130" ry="18" fill="#bbf7d0" />
        {/* Thân cây */}
        {stage === 0 ? (
          <ellipse cx="160" cy="226" rx="10" ry="7" fill="#92400e" />
        ) : (
          <g>
            <path
              d={`M150 232 Q154 ${232 - trunkH / 2} 156 ${232 - trunkH} L164 ${232 - trunkH} Q166 ${232 - trunkH / 2} 170 232 Z`}
              fill="#92400e"
            />
            {stage >= 3 ? (
              <>
                <path d={`M160 ${232 - trunkH * 0.6} Q130 ${210 - trunkH} 112 ${200 - trunkH}`} stroke="#92400e" strokeWidth="6" fill="none" strokeLinecap="round" />
                <path d={`M160 ${232 - trunkH * 0.7} Q192 ${212 - trunkH} 210 ${204 - trunkH}`} stroke="#92400e" strokeWidth="6" fill="none" strokeLinecap="round" />
              </>
            ) : null}
          </g>
        )}
        {/* Lá */}
        <g transform={`translate(${160 - 160 * scale} ${(232 - trunkH) - 118 * scale})`}>
          {spots.map((s, i) => (
            <ellipse
              key={i}
              cx={s.x * scale}
              cy={s.y * scale}
              rx={7 + s.r * 4}
              ry={5 + s.r * 2}
              transform={`rotate(${s.r * 180} ${s.x * scale} ${s.y * scale})`}
              fill={colors[s.c % colors.length]}
              opacity={0.92}
            />
          ))}
          {flowers
            ? spots
                .filter((_, i) => i % 6 === 0)
                .map((s, i) => <circle key={`f${i}`} cx={s.x * scale + 4} cy={s.y * scale - 3} r={4} fill="#f9a8d4" stroke="#fff" strokeWidth="1" />)
            : null}
          {fruits
            ? spots
                .filter((_, i) => i % 9 === 3)
                .map((s, i) => <circle key={`o${i}`} cx={s.x * scale - 3} cy={s.y * scale + 4} r={5} fill="#fb923c" />)
            : null}
        </g>
        {season === "winter" ? <text x="290" y="34" fontSize="18">❄️</text> : null}
        {season === "spring" ? <text x="286" y="34" fontSize="18">🌸</text> : null}
        {season === "summer" ? <text x="286" y="34" fontSize="18">☀️</text> : null}
        {season === "autumn" ? <text x="286" y="34" fontSize="18">🍁</text> : null}
      </svg>
      <figcaption className="mt-2 text-center">
        <p className="text-lg font-extrabold text-slate-900 dark:text-white">
          {TREE_STAGES[stage].emoji} {TREE_STAGES[stage].nameVi} · {leaves} chiếc lá
        </p>
        <p className="text-xs font-semibold text-slate-500">
          {SEASON_VI[season]}
          {next ? ` · còn ${next.leaves - leaves} việc tốt nữa để thành "${next.nameVi}"` : " · Cây đã thành cổ thụ!"}
        </p>
      </figcaption>
    </figure>
  );
};

export default LoveTree;
