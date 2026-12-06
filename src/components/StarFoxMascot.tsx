"use client";

import React, { useId } from "react";
import { OutfitHeadwear, useOutfit } from "@/components/outfits";
import { getEvolutionStage, useLearnerLevel } from "@/components/evolution";

interface StarFoxMascotProps {
  mood?: "happy" | "thinking" | "celebrating" | "waving";
  size?: number;
  className?: string;
  /** Ghi đè trang phục (mặc định lấy trang phục đang mặc) */
  outfit?: string;
  /** Ghi đè level để vẽ dáng tiến hoá (mặc định lấy level người đang học) */
  level?: number;
}

/**
 * Linh vật SVG đồng hành: Thuyền Trưởng Cáo Sao (Captain StarFox)
 * Lớn dần và có thêm trang bị theo level (xem components/evolution.tsx),
 * kết hợp với mũ/phụ kiện trong Tủ Đồ (components/outfits.tsx).
 */
export const StarFoxMascot: React.FC<StarFoxMascotProps> = ({
  mood = "happy",
  size = 96,
  className = "",
  outfit,
  level,
}) => {
  const equipped = useOutfit();
  const learnerLevel = useLearnerLevel();
  const activeOutfit = outfit ?? equipped;
  const stage = getEvolutionStage(level ?? learnerLevel).index;
  const uid = useId().replace(/:/g, "");

  const legendary = stage >= 11;
  const royal = stage >= 8;
  const fur = legendary ? "#FBBF24" : "#FB923C";
  const furDark = legendary ? "#F59E0B" : "#F97316";
  const outline = legendary ? "#92400E" : "#9A3412";
  const s = getEvolutionStage(level ?? learnerLevel).scale;

  return (
    <div
      className={`inline-flex items-center justify-center select-none animate-float-slow ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 140 140" width={size} height={size} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient
            id={`glow-${uid}`}
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(70 74) rotate(90) scale(56)"
          >
            <stop stopColor={stage >= 7 ? "#FDE047" : "#FDE68A"} />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rainbow-${uid}`} x1="0" y1="0" x2="140" y2="140" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F43F5E" />
            <stop offset="0.25" stopColor="#F59E0B" />
            <stop offset="0.5" stopColor="#22C55E" />
            <stop offset="0.75" stopColor="#3B82F6" />
            <stop offset="1" stopColor="#A855F7" />
          </linearGradient>
        </defs>

        {/* Vòng hào quang ánh sao */}
        <circle cx="70" cy="74" r="56" fill={`url(#glow-${uid})`} opacity={stage >= 7 ? 0.8 : 0.55} />
        {stage >= 7 ? (
          <circle
            cx="70"
            cy="72"
            r="63"
            stroke={legendary ? `url(#rainbow-${uid})` : "#FBBF24"}
            strokeWidth={legendary ? 4 : 3}
            strokeDasharray={legendary ? undefined : "6 6"}
            opacity="0.85"
          />
        ) : null}

        {/* Toàn bộ thân cáo — lớn dần theo dạng tiến hoá */}
        <g transform={`translate(70 134) scale(${s}) translate(-70 -134)`}>
          {/* Đôi cánh sao (Lv70+) */}
          {stage >= 9 ? (
            <g>
              <path
                d="M44 104C28 100 8 104 0 90C12 90 8 80 20 82C14 72 24 66 30 76C28 64 40 62 44 78Z"
                fill="#E0F2FE"
                stroke="#0EA5E9"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M96 104C112 100 132 104 140 90C128 90 132 80 120 82C126 72 116 66 110 76C112 64 100 62 96 78Z"
                fill="#E0F2FE"
                stroke="#0EA5E9"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="88" r="2.5" fill="#FBBF24" />
              <circle cx="124" cy="88" r="2.5" fill="#FBBF24" />
            </g>
          ) : null}

          {/* Áo choàng (Lv20+, hoàng gia từ Lv60) */}
          {stage >= 4 ? (
            <path
              d="M42 94C30 108 26 124 30 136H110C114 124 110 108 98 94Z"
              fill={royal ? "#B91C1C" : "#1D4ED8"}
              stroke={royal ? "#FBBF24" : "#1E3A8A"}
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          ) : null}

          {/* Đuôi xù bông (Lv10+) */}
          {stage >= 2 ? (
            <g>
              <path
                d="M94 120C118 122 134 102 128 80C122 94 110 102 96 106Z"
                fill={fur}
                stroke={outline}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M128 80C130 90 126 98 118 103C123 94 125 87 128 80Z" fill="#FFFBEB" />
            </g>
          ) : null}

          {/* Đôi tai cáo */}
          <path
            d="M28 56L22 22C21.5 18.5 25.5 16.5 28.2 18.8L52 39Z"
            fill={furDark}
            stroke={outline}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M31 48L27 27L44 41Z" fill="#FEF3C7" />
          <path
            d="M112 56L118 22C118.5 18.5 114.5 16.5 111.8 18.8L88 39Z"
            fill={furDark}
            stroke={outline}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M109 48L113 27L96 41Z" fill="#FEF3C7" />

          {/* Thân áo thủy thủ xanh đại dương */}
          <path
            d="M42 102C42 92 54 88 70 88C86 88 98 92 98 102L102 124C102 127 99 130 95 130H45C41 130 38 127 38 124L42 102Z"
            fill="#0284C7"
            stroke="#075985"
            strokeWidth="3.5"
          />
          <path d="M52 92L70 108L88 92" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M70 109L72.6 114.2L78.4 115L74.2 119.1L75.2 124.8L70 122.1L64.8 124.8L65.8 119.1L61.6 115L67.4 114.2L70 109Z"
            fill="#FDE047"
            stroke="#B45309"
            strokeWidth="1.8"
          />

          {/* Đai lưng thám hiểm (Lv15+) */}
          {stage >= 3 ? (
            <g>
              <rect x="40" y="124" width="60" height="6" rx="3" fill="#78350F" />
              <rect x="64" y="122.5" width="12" height="9" rx="2" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
            </g>
          ) : null}

          {/* Giáp vai (Lv30+, vàng từ Lv60) */}
          {stage >= 5 ? (
            <g>
              <ellipse cx="43" cy="100" rx="11" ry="7" fill={royal ? "#FBBF24" : "#CBD5E1"} stroke={royal ? "#92400E" : "#475569"} strokeWidth="2.5" />
              <ellipse cx="97" cy="100" rx="11" ry="7" fill={royal ? "#FBBF24" : "#CBD5E1"} stroke={royal ? "#92400E" : "#475569"} strokeWidth="2.5" />
            </g>
          ) : null}

          {/* Khăn quàng đỏ (Lv5+) */}
          {stage >= 1 ? (
            <g>
              <path
                d="M46 96C58 104 82 104 94 96L95 103C82 111 58 111 45 103Z"
                fill="#EF4444"
                stroke="#991B1B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M82 106L90 120L80 117Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" strokeLinejoin="round" />
            </g>
          ) : null}

          {/* Khuôn mặt cáo tròn bầu */}
          <ellipse cx="70" cy="68" rx="42" ry="34" fill={fur} stroke={outline} strokeWidth="3.5" />
          <path d="M31 71C36 60 50 64 70 74C90 64 104 60 109 71C107 90 91 101 70 101C49 101 33 90 31 71Z" fill="#FFFBEB" />

          {/* Mũ / phụ kiện theo trang phục đang mặc */}
          <OutfitHeadwear outfit={activeOutfit} />

          {/* Đôi mắt biểu cảm theo mood */}
          {mood === "celebrating" ? (
            <>
              <path d="M48 64C50.5 59 56.5 59 59 64" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
              <path d="M81 64C83.5 59 89.5 59 92 64" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : mood === "thinking" ? (
            <>
              <circle cx="53" cy="63" r="5.5" fill="#0F172A" />
              <circle cx="55" cy="61" r="2" fill="#FFFFFF" />
              <circle cx="87" cy="61" r="5.5" fill="#0F172A" />
              <circle cx="89" cy="59" r="2" fill="#FFFFFF" />
              <path d="M80 51L93 49" stroke="#7C2D12" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="53" cy="64" r="6" fill="#0F172A" />
              <circle cx="55" cy="61.8" r="2.2" fill="#FFFFFF" />
              <circle cx="87" cy="64" r="6" fill="#0F172A" />
              <circle cx="89" cy="61.8" r="2.2" fill="#FFFFFF" />
              {/* Lông mày quả quyết khi đã mạnh mẽ (Lv30+) */}
              {stage >= 5 ? (
                <>
                  <path d="M45 54L59 56" stroke={outline} strokeWidth="3" strokeLinecap="round" />
                  <path d="M95 54L81 56" stroke={outline} strokeWidth="3" strokeLinecap="round" />
                </>
              ) : null}
            </>
          )}

          {/* Má hồng */}
          <ellipse cx="43" cy="74" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.85" />
          <ellipse cx="97" cy="74" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.85" />

          {/* Chiếc mũi nhỏ & Nụ cười */}
          <ellipse cx="70" cy="72" rx="5" ry="3.6" fill="#1E293B" />
          {mood === "thinking" ? (
            <path d="M65 81C68 80 72 82 75 80" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          ) : (
            <path d="M62 79C65 84 75 84 78 79" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
          )}

          {/* Gậy phép ngôi sao (Lv80+) */}
          {stage >= 10 ? (
            <g>
              <path d="M112 132L124 74" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
              <path
                d="M125 60L128.4 67L136 68L130.4 73.2L132 81L125 77.2L118 81L119.6 73.2L114 68L121.6 67Z"
                fill="#FDE047"
                stroke="#B45309"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          ) : null}

          {/* Tay vẫy chào khi mood === waving hoặc celebrating */}
          {mood === "waving" || mood === "celebrating" ? (
            <path d="M102 98L118 82" stroke={furDark} strokeWidth="8" strokeLinecap="round" />
          ) : null}
        </g>

        {/* Cuốn sách phép bay lơ lửng (Lv40+) */}
        {stage >= 6 ? (
          <g>
            <path d="M6 104L20 98L34 104V120L20 114L6 120Z" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M20 98V114" stroke="#EDE9FE" strokeWidth="2" />
            <circle cx="12" cy="94" r="2" fill="#FDE047" />
            <circle cx="30" cy="92" r="1.6" fill="#FDE047" />
          </g>
        ) : null}

        {/* Các ngôi sao nhỏ lấp lánh */}
        <circle cx="18" cy="44" r="3" fill="#FBBF24" />
        <circle cx="123" cy="48" r="3.5" fill="#38BDF8" />
        {stage < 10 ? <circle cx="118" cy="108" r="2.5" fill="#FBBF24" /> : null}
      </svg>
    </div>
  );
};

export default StarFoxMascot;
