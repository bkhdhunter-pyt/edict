import React from "react";

interface StarFoxMascotProps {
  mood?: "happy" | "thinking" | "celebrating" | "waving";
  size?: number;
  className?: string;
}

/**
 * Linh vật SVG đồng hành: Thuyền Trưởng Cáo Sao (Captain StarFox)
 * Thiết kế bo tròn dễ thương theo chủ đề Phiêu lưu Khám phá (Xanh Dương - Vàng Ánh Sao)
 */
export const StarFoxMascot: React.FC<StarFoxMascotProps> = ({
  mood = "happy",
  size = 96,
  className = "",
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center select-none animate-float-slow ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 140 140"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Vòng hào quang ánh sao */}
        <circle cx="70" cy="74" r="56" fill="url(#glowGrad)" opacity="0.55" />

        {/* Đôi tai cáo */}
        <path
          d="M28 56L22 22C21.5 18.5 25.5 16.5 28.2 18.8L52 39Z"
          fill="#F97316"
          stroke="#9A3412"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path d="M31 48L27 27L44 41Z" fill="#FEF3C7" />

        <path
          d="M112 56L118 22C118.5 18.5 114.5 16.5 111.8 18.8L88 39Z"
          fill="#F97316"
          stroke="#9A3412"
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
        {/* Cổ áo thủy thủ vàng ánh sao */}
        <path
          d="M52 92L70 108L88 92"
          stroke="#FBBF24"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Huy hiệu ngôi sao trước ngực */}
        <path
          d="M70 109L72.6 114.2L78.4 115L74.2 119.1L75.2 124.8L70 122.1L64.8 124.8L65.8 119.1L61.6 115L67.4 114.2L70 109Z"
          fill="#FDE047"
          stroke="#B45309"
          strokeWidth="1.8"
        />

        {/* Khuôn mặt cáo tròn bầu */}
        <ellipse
          cx="70"
          cy="68"
          rx="42"
          ry="34"
          fill="#FB923C"
          stroke="#9A3412"
          strokeWidth="3.5"
        />
        {/* Má trắng kem dễ thương */}
        <path
          d="M31 71C36 60 50 64 70 74C90 64 104 60 109 71C107 90 91 101 70 101C49 101 33 90 31 71Z"
          fill="#FFFBEB"
        />

        {/* Mũ Thuyền Trưởng Ánh Sao */}
        <path
          d="M42 38C45 22 56 16 70 16C84 16 95 22 98 38H42Z"
          fill="#0EA5E9"
          stroke="#075985"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <rect
          x="38"
          y="35"
          width="64"
          height="9"
          rx="4.5"
          fill="#0369A1"
          stroke="#075985"
          strokeWidth="3"
        />
        {/* Ngôi sao trên mũ thuyền trưởng */}
        <circle cx="70" cy="27" r="7" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
        <circle cx="70" cy="27" r="2.8" fill="#FFFBEB" />

        {/* Đôi mắt biểu cảm theo mood */}
        {mood === "celebrating" ? (
          <>
            <path
              d="M48 64C50.5 59 56.5 59 59 64"
              stroke="#0F172A"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M81 64C83.5 59 89.5 59 92 64"
              stroke="#0F172A"
              strokeWidth="4"
              strokeLinecap="round"
            />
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
          </>
        )}

        {/* Má hồng */}
        <ellipse cx="43" cy="74" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.85" />
        <ellipse cx="97" cy="74" rx="5.5" ry="3.2" fill="#FDA4AF" opacity="0.85" />

        {/* Chiếc mũi nhỏ & Nụ cười */}
        <ellipse cx="70" cy="72" rx="5" ry="3.6" fill="#1E293B" />
        {mood === "thinking" ? (
          <path
            d="M65 81C68 80 72 82 75 80"
            stroke="#1E293B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M62 79C65 84 75 84 78 79"
            stroke="#1E293B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        )}

        {/* Tay vẫy chào khi mood === waving hoặc celebrating */}
        {(mood === "waving" || mood === "celebrating") && (
          <path
            d="M102 98L118 82"
            stroke="#F97316"
            strokeWidth="8"
            strokeLinecap="round"
          />
        )}

        {/* Các ngôi sao nhỏ lấp lánh */}
        <circle cx="18" cy="44" r="3" fill="#FBBF24" />
        <circle cx="123" cy="48" r="3.5" fill="#38BDF8" />
        <circle cx="118" cy="108" r="2.5" fill="#FBBF24" />

        <defs>
          <radialGradient id="glowGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(70 74) rotate(90) scale(56)">
            <stop stopColor="#FDE68A" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
};

export default StarFoxMascot;
