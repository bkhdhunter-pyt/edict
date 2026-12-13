"use client";

import React, { createContext, useContext } from "react";

export interface OutfitDefinition {
  id: string;
  nameVi: string;
  unlockLevel: number;
  /** Trang phục thưởng theo Mốc chăm chỉ: cần đủ số ngày đã mở Rương Kho Báu */
  unlockDays?: number;
  /** Mô tả ngắn cách mở khoá */
  hintVi: string;
}

export const OUTFITS: OutfitDefinition[] = [
  { id: "captain", nameVi: "Mũ Thuyền Trưởng", unlockLevel: 1, hintVi: "Có sẵn từ đầu" },
  { id: "conical", nameVi: "Nón Lá Việt Nam", unlockLevel: 3, hintVi: "Đạt Level 3" },
  { id: "graduate", nameVi: "Mũ Tốt Nghiệp", unlockLevel: 6, hintVi: "Đạt Level 6" },
  { id: "headphones", nameVi: "Tai Nghe DJ", unlockLevel: 10, hintVi: "Đạt Level 10" },
  { id: "pirate", nameVi: "Mũ Hải Tặc", unlockLevel: 15, hintVi: "Đạt Level 15" },
  { id: "astronaut", nameVi: "Mũ Phi Hành Gia", unlockLevel: 25, hintVi: "Đạt Level 25" },
  { id: "wizard", nameVi: "Mũ Phù Thuỷ Từ Vựng", unlockLevel: 40, hintVi: "Đạt Level 40" },
  { id: "crown", nameVi: "Vương Miện Huyền Thoại", unlockLevel: 60, hintVi: "Đạt Level 60" },
  { id: "flower", nameVi: "Vòng Hoa Chăm Ngoan", unlockLevel: 1, unlockDays: 7, hintVi: "Mở rương 7 ngày" },
  { id: "flame", nameVi: "Băng Đô Ngọn Lửa", unlockLevel: 1, unlockDays: 30, hintVi: "Mở rương 30 ngày" },
  { id: "golden", nameVi: "Mũ Hoàng Kim Kho Báu", unlockLevel: 1, unlockDays: 100, hintVi: "Mở rương 100 ngày" },
  { id: "halo", nameVi: "Hào Quang Cầu Vồng", unlockLevel: 1, unlockDays: 365, hintVi: "Mở rương 365 ngày" },
];

/** `studyDays`: tổng số ngày đã mở Rương Kho Báu (cho trang phục Mốc chăm chỉ) */
export function isOutfitUnlocked(id: string, level: number, studyDays = 0): boolean {
  const def = OUTFITS.find((o) => o.id === id);
  if (!def) return false;
  return def.unlockDays ? studyDays >= def.unlockDays : level >= def.unlockLevel;
}

export const OutfitContext = createContext<string>("captain");

export function useOutfit(): string {
  return useContext(OutfitContext);
}

/** Phần mũ/phụ kiện vẽ trên đầu Cáo Sao (khung SVG 140x140) */
export function OutfitHeadwear({ outfit }: { outfit: string }): React.JSX.Element {
  switch (outfit) {
    case "conical":
      return (
        <g>
          <path d="M30 42L70 8L110 42Z" fill="#FDE68A" stroke="#A16207" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M50 25L90 25M42 33L98 33" stroke="#CA8A04" strokeWidth="2" />
        </g>
      );
    case "graduate":
      return (
        <g>
          <rect x="48" y="28" width="44" height="14" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <path d="M30 26L70 12L110 26L70 38Z" fill="#334155" stroke="#0F172A" strokeWidth="3" strokeLinejoin="round" />
          <path d="M104 27V44" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          <circle cx="104" cy="46" r="3.5" fill="#FBBF24" />
        </g>
      );
    case "headphones":
      return (
        <g>
          <path d="M30 64C30 30 110 30 110 64" stroke="#7C3AED" strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="21" y="56" width="16" height="24" rx="7" fill="#A78BFA" stroke="#5B21B6" strokeWidth="3" />
          <rect x="103" y="56" width="16" height="24" rx="7" fill="#A78BFA" stroke="#5B21B6" strokeWidth="3" />
        </g>
      );
    case "pirate":
      return (
        <g>
          <path d="M28 42C40 14 100 14 112 42C96 36 44 36 28 42Z" fill="#1F2937" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="70" cy="28" r="6" fill="#F8FAFC" />
          <path d="M66 36L74 36" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "astronaut":
      return (
        <g>
          <circle cx="70" cy="66" r="50" fill="#BAE6FD" fillOpacity="0.28" stroke="#E2E8F0" strokeWidth="5" />
          <path d="M40 34C52 24 88 24 100 34" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case "wizard":
      return (
        <g>
          <path d="M36 42L76 2L100 42Z" fill="#4338CA" stroke="#1E1B4B" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="30" y="38" width="80" height="8" rx="4" fill="#312E81" stroke="#1E1B4B" strokeWidth="3" />
          <circle cx="72" cy="24" r="3" fill="#FDE047" />
          <circle cx="62" cy="32" r="2" fill="#FDE047" />
          <circle cx="82" cy="34" r="2" fill="#FDE047" />
        </g>
      );
    case "crown":
      return (
        <g>
          <path d="M42 42L38 16L56 30L70 10L84 30L102 16L98 42Z" fill="#FBBF24" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="70" cy="32" r="4" fill="#F43F5E" />
          <circle cx="54" cy="36" r="3" fill="#38BDF8" />
          <circle cx="86" cy="36" r="3" fill="#10B981" />
        </g>
      );
    case "flower":
      return (
        <g>
          <path d="M32 44C44 30 96 30 108 44" stroke="#16A34A" strokeWidth="4" fill="none" strokeLinecap="round" />
          {[
            [36, 40, "#F472B6"],
            [52, 32, "#FBBF24"],
            [70, 29, "#F87171"],
            [88, 32, "#A78BFA"],
            [104, 40, "#38BDF8"],
          ].map(([cx, cy, color]) => (
            <g key={`${cx}`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <circle
                  key={deg}
                  cx={Number(cx) + 5 * Math.cos((deg * Math.PI) / 180)}
                  cy={Number(cy) + 5 * Math.sin((deg * Math.PI) / 180)}
                  r="4"
                  fill={String(color)}
                  stroke="#FFFFFF"
                  strokeWidth="1"
                />
              ))}
              <circle cx={Number(cx)} cy={Number(cy)} r="3" fill="#FEF08A" />
            </g>
          ))}
        </g>
      );
    case "flame":
      return (
        <g>
          <rect x="34" y="36" width="72" height="9" rx="4.5" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
          <path
            d="M70 6C78 16 86 22 84 32C83 38 77 40 70 40C63 40 57 38 56 32C55 24 62 22 64 14C67 20 70 20 70 6Z"
            fill="#F97316"
            stroke="#C2410C"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M70 20C74 26 77 29 76 33C75 36 72 37 70 37C67 37 64 35 64 32C64 28 68 27 70 20Z" fill="#FDE047" />
        </g>
      );
    case "golden":
      return (
        <g>
          <path
            d="M40 38C43 20 55 13 70 13C85 13 97 20 100 38H40Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect x="36" y="35" width="68" height="9" rx="4.5" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
          <path d="M70 18L75 26L70 34L65 26Z" fill="#22D3EE" stroke="#0E7490" strokeWidth="2" strokeLinejoin="round" />
          <path d="M50 22L52 26L56 27L52 28L50 32L48 28L44 27L48 26Z" fill="#FFFBEB" />
          <path d="M92 21L93.5 24L97 25L93.5 26L92 29L90.5 26L87 25L90.5 24Z" fill="#FFFBEB" />
        </g>
      );
    case "halo":
      return (
        <g fill="none" strokeLinecap="round">
          <path d="M22 46C26 8 114 8 118 46" stroke="#F87171" strokeWidth="4" />
          <path d="M27 46C31 14 109 14 113 46" stroke="#FBBF24" strokeWidth="4" />
          <path d="M32 46C36 20 104 20 108 46" stroke="#34D399" strokeWidth="4" />
          <path d="M37 46C41 26 99 26 103 46" stroke="#60A5FA" strokeWidth="4" />
          <ellipse cx="70" cy="12" rx="20" ry="5" stroke="#FDE047" strokeWidth="3.5" />
        </g>
      );
    default:
      // Mũ Thuyền Trưởng Ánh Sao (mặc định)
      return (
        <g>
          <path
            d="M42 38C45 22 56 16 70 16C84 16 95 22 98 38H42Z"
            fill="#0EA5E9"
            stroke="#075985"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <rect x="38" y="35" width="64" height="9" rx="4.5" fill="#0369A1" stroke="#075985" strokeWidth="3" />
          <circle cx="70" cy="27" r="7" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <circle cx="70" cy="27" r="2.8" fill="#FFFBEB" />
        </g>
      );
  }
}
