"use client";

import React, { useId } from "react";
import { ELEMENT_INFO, type PetLine } from "@/data/companions";

export type PetMood =
  | "idle"
  | "happy"
  | "excited"
  | "sad"
  | "sleepy"
  | "determined"
  | "love"
  /** Thế thủ chiến đấu: mày nhíu, nghiến răng, hào quang hệ toả ra */
  | "fierce"
  /** Ra đòn: lao tới và tung tuyệt chiêu theo hệ */
  | "attack"
  /** Chiến thắng: giơ tay, mắt sao */
  | "victory"
  /** Trúng đòn: choáng một chút (không đau, không buồn) */
  | "dizzy";

const DARK = "#1e293b";
const DARK_INK = DARK;
const OUTLINE = "rgba(30,41,59,0.32)";

const BODY: Record<PetLine["body"], { top: number; bottom: number; d: string }> = {
  round: { top: 43, bottom: 101, d: "M60 43 C 80 43, 91 56, 91 72 C 91 90, 78 101, 60 101 C 42 101, 29 90, 29 72 C 29 56, 40 43, 60 43 Z" },
  bean: { top: 36, bottom: 102, d: "M60 36 C 79 36, 87 52, 87 69 C 87 90, 76 102, 60 102 C 44 102, 33 90, 33 69 C 33 52, 41 36, 60 36 Z" },
  pear: { top: 38, bottom: 103, d: "M60 38 C 80 38, 90 64, 90 82 C 90 98, 76 103, 60 103 C 44 103, 30 98, 30 82 C 30 64, 40 38, 60 38 Z" },
  /** Khối lập phương bo tròn (Bù-Lông) */
  box: { top: 44, bottom: 102, d: "M42 44 L78 44 Q 90 44 90 56 L90 90 Q 90 102 78 102 L42 102 Q 30 102 30 90 L30 56 Q 30 44 42 44 Z" },
  /** Giọt bạc: đỉnh nhọn, mắt đặt thấp hơn đỉnh */
  drop: { top: 46, bottom: 102, d: "M60 26 C 67 39, 90 58, 90 78 C 90 94, 77 102, 60 102 C 43 102, 30 94, 30 78 C 30 58, 53 39, 60 26 Z" },
};

/** Màn hình mặt của các bạn rô-bốt hệ Kim: nền tối, mắt LED sáng */
const ROBOT_SCREEN: Record<NonNullable<PetLine["robot"]>, { bg: string; ink: string }> = {
  iron: { bg: "#1e293b", ink: "#67e8f9" },
  copper: { bg: "#292524", ink: "#fdba74" },
  silver: { bg: "#0f172a", ink: "#a5f3fc" },
  gold: { bg: "#422006", ink: "#fef08a" },
};

function star(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return pts.join(" ");
}

function Ears({ kind, T, main, inner, accent }: { kind: PetLine["ears"]; T: number; main: string; inner: string; accent: string }) {
  switch (kind) {
    case "cat":
      return (
        <g stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round">
          <polygon points={`40,${T + 12} 36,${T - 11} 57,${T + 3}`} fill={main} />
          <polygon points={`80,${T + 12} 84,${T - 11} 63,${T + 3}`} fill={main} />
          <polygon points={`42,${T + 8} 40,${T - 4} 52,${T + 3}`} fill={inner} stroke="none" />
          <polygon points={`78,${T + 8} 80,${T - 4} 68,${T + 3}`} fill={inner} stroke="none" />
        </g>
      );
    case "fox":
      return (
        <g stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round">
          <polygon points={`38,${T + 14} 31,${T - 18} 57,${T + 3}`} fill={main} />
          <polygon points={`82,${T + 14} 89,${T - 18} 63,${T + 3}`} fill={main} />
          <polygon points={`40,${T + 8} 35,${T - 9} 51,${T + 3}`} fill={accent} stroke="none" opacity="0.55" />
          <polygon points={`80,${T + 8} 85,${T - 9} 69,${T + 3}`} fill={accent} stroke="none" opacity="0.55" />
        </g>
      );
    case "bunny":
      return (
        <g stroke={OUTLINE} strokeWidth="1.5">
          <ellipse cx="47" cy={T - 9} rx="7" ry="17" transform={`rotate(-12 47 ${T - 9})`} fill={main} />
          <ellipse cx="73" cy={T - 9} rx="7" ry="17" transform={`rotate(12 73 ${T - 9})`} fill={main} />
          <ellipse cx="47" cy={T - 8} rx="3.5" ry="12" transform={`rotate(-12 47 ${T - 8})`} fill={inner} stroke="none" />
          <ellipse cx="73" cy={T - 8} rx="3.5" ry="12" transform={`rotate(12 73 ${T - 8})`} fill={inner} stroke="none" />
        </g>
      );
    case "bear":
      return (
        <g stroke={OUTLINE} strokeWidth="1.5">
          <circle cx="40" cy={T + 6} r="9" fill={main} />
          <circle cx="80" cy={T + 6} r="9" fill={main} />
          <circle cx="40" cy={T + 6} r="4.5" fill={inner} stroke="none" />
          <circle cx="80" cy={T + 6} r="4.5" fill={inner} stroke="none" />
        </g>
      );
    case "fin":
      return (
        <g fill={accent} opacity="0.85" stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round">
          <path d={`M33 ${T + 30} L14 ${T + 20} L22 ${T + 42} Z`} />
          <path d={`M87 ${T + 30} L106 ${T + 20} L98 ${T + 42} Z`} />
        </g>
      );
    case "horn":
      return (
        <g fill={accent} stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round">
          <polygon points={`48,${T + 5} 50,${T - 12} 56,${T + 3}`} />
          <polygon points={`72,${T + 5} 70,${T - 12} 64,${T + 3}`} />
        </g>
      );
    case "feather":
      return (
        <g fill={accent} stroke={OUTLINE} strokeWidth="1">
          <ellipse cx="54" cy={T - 3} rx="3.2" ry="9" transform={`rotate(-25 54 ${T - 3})`} />
          <ellipse cx="60" cy={T - 7} rx="3.4" ry="10" />
          <ellipse cx="66" cy={T - 3} rx="3.2" ry="9" transform={`rotate(25 66 ${T - 3})`} />
        </g>
      );
    case "antenna":
      return (
        <g stroke={DARK} strokeWidth="1.8" strokeLinecap="round">
          <path d={`M53 ${T + 4} Q 48 ${T - 6} 44 ${T - 13}`} fill="none" />
          <path d={`M67 ${T + 4} Q 72 ${T - 6} 76 ${T - 13}`} fill="none" />
          <circle cx="44" cy={T - 14} r="4" fill={accent} stroke="none" />
          <circle cx="76" cy={T - 14} r="4" fill={accent} stroke="none" />
        </g>
      );
    default:
      return null;
  }
}

function Tail({ kind, B, main, inner, accent }: { kind: PetLine["tail"]; B: number; main: string; inner: string; accent: string }) {
  switch (kind) {
    case "fluffy":
      return (
        <g stroke={OUTLINE} strokeWidth="1.5">
          <ellipse cx="95" cy={B - 20} rx="11" ry="9" fill={main} />
          <ellipse cx="99" cy={B - 22} rx="5" ry="4" fill={inner} stroke="none" />
        </g>
      );
    case "curl":
      return <path d={`M84 ${B - 14} C 104 ${B - 14}, 106 ${B - 36}, 95 ${B - 36} C 88 ${B - 36}, 88 ${B - 27}, 95 ${B - 27}`} stroke={main} strokeWidth="6" fill="none" strokeLinecap="round" />;
    case "fish":
      return <path d={`M84 ${B - 16} L106 ${B - 30} L103 ${B - 3} Z`} fill={accent} stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round" />;
    case "flame":
      return (
        <g>
          <path d={`M84 ${B - 12} C 100 ${B - 12}, 97 ${B - 30}, 104 ${B - 42} C 110 ${B - 27}, 114 ${B - 16}, 100 ${B - 6} Z`} fill={accent} />
          <path d={`M90 ${B - 12} C 99 ${B - 12}, 99 ${B - 22}, 103 ${B - 29} C 106 ${B - 20}, 106 ${B - 14}, 99 ${B - 9} Z`} fill="#fde047" />
        </g>
      );
    case "leaf":
      return (
        <g>
          <ellipse cx="97" cy={B - 22} rx="13" ry="6" transform={`rotate(-38 97 ${B - 22})`} fill={accent} />
          <path d={`M87 ${B - 13} L106 ${B - 31}`} stroke="#ffffff" strokeWidth="1" opacity="0.7" />
        </g>
      );
    case "bolt":
      return <polyline points={`84,${B - 12} 97,${B - 20} 92,${B - 25} 107,${B - 38}`} fill="none" stroke={accent} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />;
    case "star":
      return (
        <g>
          <path d={`M84 ${B - 14} Q 98 ${B - 16} 100 ${B - 32}`} stroke={main} strokeWidth="4" fill="none" strokeLinecap="round" />
          <polygon points={star(101, B - 35, 7)} fill={accent} />
        </g>
      );
    case "cloud":
      return (
        <g fill={inner} stroke={OUTLINE} strokeWidth="1.2">
          <circle cx="94" cy={B - 16} r="7" />
          <circle cx="102" cy={B - 22} r="6.5" />
          <circle cx="102" cy={B - 11} r="6" />
        </g>
      );
    default:
      return null;
  }
}

function Accessory({ element, T, big }: { element: PetLine["element"]; T: number; big: boolean }) {
  const s = big ? 1.35 : 1;
  const tr = `translate(60 ${T - 2}) scale(${s}) translate(-60 ${-(T - 2)})`;
  const y = T - 2;
  const c = ELEMENT_INFO[element].color;
  let el: React.ReactNode = null;
  switch (element) {
    case "leaf":
      el = (
        <g>
          <path d={`M60 ${y + 4} L60 ${y - 8}`} stroke="#15803d" strokeWidth="2" />
          <ellipse cx="54" cy={y - 10} rx="7" ry="3.5" transform={`rotate(-25 54 ${y - 10})`} fill="#22c55e" />
          <ellipse cx="66" cy={y - 10} rx="7" ry="3.5" transform={`rotate(25 66 ${y - 10})`} fill="#4ade80" />
        </g>
      );
      break;
    case "fire":
      el = (
        <g>
          <path d={`M60 ${y + 4} C 50 ${y + 2}, 52 ${y - 8}, 58 ${y - 16} C 60 ${y - 8}, 66 ${y - 10}, 64 ${y - 18} C 72 ${y - 8}, 70 ${y + 2}, 60 ${y + 4} Z`} fill="#f97316" />
          <path d={`M60 ${y + 2} C 56 ${y}, 57 ${y - 5}, 60 ${y - 9} C 63 ${y - 5}, 64 ${y}, 60 ${y + 2} Z`} fill="#fde047" />
        </g>
      );
      break;
    case "water":
      el = <path d={`M60 ${y - 16} C 66 ${y - 7}, 68 ${y - 3}, 68 ${y} A 8 8 0 0 1 52 ${y} C 52 ${y - 3}, 54 ${y - 7}, 60 ${y - 16} Z`} fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />;
      break;
    case "spark":
      el = <polygon points={`62,${y - 18} 53,${y - 4} 59,${y - 4} 56,${y + 4} 67,${y - 9} 61,${y - 9}`} fill="#facc15" stroke="#7c3aed" strokeWidth="1.2" strokeLinejoin="round" />;
      break;
    case "wind":
      el = <path d={`M48 ${y - 4} C 56 ${y - 4}, 70 ${y - 6}, 70 ${y - 12} C 70 ${y - 17}, 62 ${y - 17}, 62 ${y - 12} M52 ${y - 9} C 58 ${y - 9}, 63 ${y - 9}, 66 ${y - 11}`} fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" />;
      break;
    case "rock":
      el = (
        <g stroke="#ffffff" strokeWidth="1" strokeLinejoin="round">
          <polygon points={`55,${y + 2} 57,${y - 12} 61,${y + 2}`} fill="#a78bfa" />
          <polygon points={`60,${y + 2} 63,${y - 16} 67,${y + 2}`} fill="#c4b5fd" />
        </g>
      );
      break;
    case "star":
      el = <polygon points={star(60, y - 9, 9)} fill="#facc15" stroke="#ffffff" strokeWidth="1.2" />;
      break;
    case "dream":
      el = <path d={`M64 ${y - 18} A 10 10 0 1 0 64 ${y + 1} A 7.5 7.5 0 1 1 64 ${y - 18} Z`} fill="#fde68a" stroke="#ffffff" strokeWidth="1" />;
      break;
    case "earth":
      el = (
        <g stroke="#7c2d12" strokeWidth="1" strokeLinejoin="round">
          <path d={`M50 ${y + 3} L54 ${y - 9} L66 ${y - 9} L70 ${y + 3} Z`} fill="#ea8a5b" />
          <path d={`M52 ${y - 9} L68 ${y - 9} L66 ${y - 13} L54 ${y - 13} Z`} fill="#c2410c" />
          <path d={`M55 ${y - 3} L65 ${y - 3}`} stroke="#fde7d6" strokeWidth="1.4" />
        </g>
      );
      break;
    case "metal":
      el = (
        <g>
          <circle cx="60" cy={y - 8} r="8" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 1.6" />
          <circle cx="60" cy={y - 8} r="5.4" fill="#94a3b8" stroke="#475569" strokeWidth="1" />
          <circle cx="60" cy={y - 8} r="2.2" fill="#f8fafc" />
        </g>
      );
      break;
  }
  return <g transform={tr}>{el}</g>;
}

type Robot = NonNullable<PetLine["robot"]>;

/** Chi tiết phía sau thân (cánh sao, áo choàng, vòng cảm biến, hào quang mặt trời) */
function RobotBack({ robot, stage, T, B, eyeY }: { robot: Robot; stage: 0 | 1 | 2; T: number; B: number; eyeY: number }) {
  switch (robot) {
    case "gold":
      return (
        <g>
          {stage === 2 ? (
            <g stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" opacity="0.8" className="pet-aura">
              {Array.from({ length: 12 }, (_, i) => {
                const a = (Math.PI / 6) * i;
                const cy = T + 28;
                const p = (r: number) => `${(60 + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
                return <path key={i} d={`M${p(40)} L${p(50)}`} />;
              })}
            </g>
          ) : null}
          {stage >= 1 ? (
            <path d={`M38 ${T + 18} C 26 ${B - 20}, 24 ${B}, 30 ${B + 4} L90 ${B + 4} C 96 ${B}, 94 ${B - 20}, 82 ${T + 18} Z`} fill="#dc2626" opacity="0.85" stroke="#fbbf24" strokeWidth="1.6" />
          ) : (
            <polygon points={star(60, T + 30, 42)} fill="#facc15" stroke="rgba(30,41,59,0.32)" strokeWidth="1.6" strokeLinejoin="round" />
          )}
        </g>
      );
    case "silver":
      return stage >= 1 ? <path d={`M20 ${eyeY + 24} A 40 9 0 0 1 100 ${eyeY + 24}`} fill="none" stroke="#67e8f9" strokeWidth="2.6" opacity="0.7" /> : null;
    default:
      return null;
  }
}

/** Chi tiết phía trước thân: ốc vít, mũ, giáp, ăng-ten lò xo, vương miện, lõi pha lê… */
function RobotFront({ robot, stage, T, B, eyeY, mood }: { robot: Robot; stage: 0 | 1 | 2; T: number; B: number; eyeY: number; mood: PetMood }) {
  const cheerful = mood === "happy" || mood === "excited" || mood === "victory" || mood === "love";
  switch (robot) {
    case "iron":
      return (
        <g>
          {stage === 0 ? (
            <g stroke="#475569" strokeWidth="1.2">
              <rect x="57" y={T - 9} width="6" height="10" fill="#cbd5e1" />
              <path d={`M57 ${T - 6} L63 ${T - 4} M57 ${T - 2} L63 ${T}`} />
              <ellipse cx="60" cy={T - 10} rx="8" ry="3.4" fill="#94a3b8" />
              <path d={`M56 ${T - 10} L64 ${T - 10}`} strokeWidth="1.6" />
            </g>
          ) : null}
          {stage === 1 ? (
            <g stroke="#334155" strokeWidth="1.3" strokeLinejoin="round">
              <path d={`M33 ${T + 9} Q 34 ${T - 14} 60 ${T - 14} Q 86 ${T - 14} 87 ${T + 9} Z`} fill="#94a3b8" />
              <rect x="28" y={T + 6} width="64" height="6" rx="3" fill="#64748b" />
              <path d={`M60 ${T - 14} L60 ${T + 6}`} stroke="#cbd5e1" strokeWidth="3" />
              {/* Bánh xích */}
              <rect x="32" y={B - 7} width="56" height="12" rx="6" fill="#334155" />
              {[40, 50, 60, 70, 80].map((x) => (
                <circle key={x} cx={x} cy={B - 1} r="3" fill="#94a3b8" stroke="none" />
              ))}
              {/* Tay kẹp */}
              <path d={`M22 ${eyeY + 28} l-5 6 l5 3 M30 ${eyeY + 30} l-3 7`} fill="none" stroke="#475569" strokeWidth="2.6" strokeLinecap="round" />
              <path d={`M98 ${eyeY + 28} l5 6 l-5 3 M90 ${eyeY + 30} l3 7`} fill="none" stroke="#475569" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          ) : null}
          {stage === 2 ? (
            <g strokeLinejoin="round">
              {/* Mào hiệp sĩ */}
              <path d={`M52 ${T + 2} L60 ${T - 18} L68 ${T + 2} Z`} fill="#38bdf8" stroke="#0369a1" strokeWidth="1.2" />
              {/* Giáp ngực */}
              <path d={`M44 ${eyeY + 20} L76 ${eyeY + 20} L74 ${B - 12} Q 60 ${B - 2} 46 ${B - 12} Z`} fill="#cbd5e1" stroke="#334155" strokeWidth="1.4" />
              <path d={`M50 ${eyeY + 26} L56 ${eyeY + 26} L56 ${eyeY + 32} L64 ${eyeY + 32} M60 ${B - 10} L60 ${eyeY + 38} L70 ${eyeY + 38} M52 ${eyeY + 38} L52 ${B - 14}`} fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" className="pet-glow" />
              <circle cx="60" cy={eyeY + 32} r="2.6" fill="#7dd3fc" />
              {/* Giáp vai */}
              <ellipse cx="31" cy={eyeY + 14} rx="9" ry="6" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              <ellipse cx="89" cy={eyeY + 14} rx="9" ry="6" fill="#94a3b8" stroke="#334155" strokeWidth="1.2" />
              {/* Cờ-lê ở tay */}
              <path d={`M93 ${eyeY + 26} l9 -8 m-3 -3 a4 4 0 1 0 6 6`} fill="none" stroke="#64748b" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      );
    case "copper": {
      const spring = (x0: number, dir: number) => {
        let d = `M${x0} ${T + 2}`;
        for (let i = 1; i <= 5; i++) d += ` L${x0 + dir * (i % 2 ? 4 : -1) + dir * i * 1.2} ${T + 2 - i * 3.4}`;
        return d;
      };
      return (
        <g>
          {stage === 0 ? <rect x="53" y={T - 4} width="14" height="6" rx="2" fill="#fbbf24" stroke="#9a3412" strokeWidth="1.2" /> : null}
          <g className={cheerful || mood === "fierce" ? "pet-wiggle" : undefined}>
            <path d={spring(50, -1)} fill="none" stroke="#b45309" strokeWidth="1.8" strokeLinejoin="round" />
            <path d={spring(70, 1)} fill="none" stroke="#b45309" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx="43" cy={T - 16} r="3.6" fill="#fde047" stroke="#b45309" strokeWidth="1" />
            <circle cx="77" cy={T - 16} r="3.6" fill="#fde047" stroke="#b45309" strokeWidth="1" />
          </g>
          {cheerful ? (
            <g fill="#fde047">
              <polygon points={star(30, T + 2, 3.5)} />
              <polygon points={star(92, T + 6, 3)} />
              <polygon points={star(26, eyeY + 18, 2.5)} />
            </g>
          ) : null}
          {stage >= 1 ? (
            <g>
              {/* Giày trượt phản lực */}
              <path d={`M34 ${B + 2} L24 ${B - 1} L34 ${B - 4} Z M86 ${B + 2} L96 ${B - 1} L86 ${B - 4} Z`} fill="#fb923c" className="pet-glow" />
              <rect x="36" y={B - 6} width="22" height="9" rx="4" fill="#57534e" />
              <rect x="62" y={B - 6} width="22" height="9" rx="4" fill="#57534e" />
              {/* Tụ điện ở tay */}
              <rect x="23" y={eyeY + 24} width="9" height="11" rx="2" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1" />
              <rect x="88" y={eyeY + 24} width="9" height="11" rx="2" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1" />
              <path d={`M23 ${eyeY + 28} L32 ${eyeY + 28} M88 ${eyeY + 28} L97 ${eyeY + 28}`} stroke="#ffffff" strokeWidth="1" />
            </g>
          ) : null}
          {stage === 2 ? (
            <g>
              <ellipse cx="60" cy={eyeY + 32} rx="11" ry="9" fill="#ffffff" opacity="0.35" stroke="#ffffff" strokeWidth="1.2" />
              <path d={`M54 ${eyeY + 32} q 2 -4 4 0 t 4 0 t 4 0`} fill="none" stroke="#b45309" strokeWidth="1.4" />
            </g>
          ) : null}
        </g>
      );
    }
    case "silver":
      return (
        <g>
          <ellipse cx="45" cy={eyeY - 8} rx="4" ry="8" transform={`rotate(30 45 ${eyeY - 8})`} fill="#ffffff" opacity="0.75" />
          {stage >= 1 ? (
            <g>
              <path d={`M20 ${eyeY + 24} A 40 9 0 0 0 100 ${eyeY + 24}`} fill="none" stroke="#67e8f9" strokeWidth="2.6" />
              <circle cx="24" cy={eyeY + 28} r="2.6" fill="#a5f3fc" />
              <circle cx="60" cy={eyeY + 33} r="2.6" fill="#a5f3fc" />
              <circle cx="96" cy={eyeY + 28} r="2.6" fill="#a5f3fc" />
            </g>
          ) : null}
          {stage === 2 ? (
            <g>
              <path d={`M60 ${T - 18} L60 ${T - 30}`} stroke="#94a3b8" strokeWidth="1.6" />
              <polygon points={star(60, T - 32, 4)} fill="#facc15" />
            </g>
          ) : null}
        </g>
      );
    case "gold": {
      const tilt = stage === 0 ? -14 : 0;
      const s = stage === 0 ? 0.8 : 1;
      return (
        <g>
          <g transform={`translate(60 ${T - 2}) rotate(${tilt}) scale(${s}) translate(-60 ${-(T - 2)})`}>
            <path d={`M47 ${T} L45 ${T - 14} L53 ${T - 7} L60 ${T - 18} L67 ${T - 7} L75 ${T - 14} L73 ${T} Z`} fill="#fbbf24" stroke="#b45309" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="60" cy={T - 5} r="2.4" fill="#ef4444" />
          </g>
          {stage === 2 ? (
            <g className="pet-glow">
              <polygon points={`60,${eyeY + 20} 68,${eyeY + 30} 60,${eyeY + 40} 52,${eyeY + 30}`} fill="#a5f3fc" stroke="#ffffff" strokeWidth="1.5" />
              <polygon points={`60,${eyeY + 24} 64,${eyeY + 30} 60,${eyeY + 36} 56,${eyeY + 30}`} fill="#ffffff" opacity="0.8" />
            </g>
          ) : null}
        </g>
      );
    }
  }
}

/** Mũ kính phi hành gia của Ngân-Hà — vẽ đè lên mặt, trong suốt */
function SilverHelmet({ eyeY, uid }: { eyeY: number; uid: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`rb${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9a8d4" />
          <stop offset="0.35" stopColor="#fde68a" />
          <stop offset="0.65" stopColor="#a7f3d0" />
          <stop offset="1" stopColor="#a5b4fc" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy={eyeY + 2} rx="27" ry="22" fill={`url(#rb${uid})`} opacity="0.22" stroke="#ffffff" strokeWidth="2" />
      <path d={`M40 ${eyeY - 8} Q 46 ${eyeY - 17} 56 ${eyeY - 18}`} stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
    </g>
  );
}

function Wings({ color, T }: { color: string; T: number }) {
  return (
    <g fill={color} opacity="0.72" stroke="#ffffff" strokeWidth="1.5" className="pet-wings">
      <path d={`M34 ${T + 30} C 10 ${T + 6}, 4 ${T + 36}, 18 ${T + 46} C 22 ${T + 50}, 30 ${T + 46}, 34 ${T + 40} Z`} />
      <path d={`M86 ${T + 30} C 110 ${T + 6}, 116 ${T + 36}, 102 ${T + 46} C 98 ${T + 50}, 90 ${T + 46}, 86 ${T + 40} Z`} />
    </g>
  );
}

/** Hào quang thế thủ: các tia màu hệ toả ra quanh chân */
function BattleAura({ color }: { color: string }) {
  return (
    <g className="pet-aura">
      <ellipse cx="60" cy="108" rx="40" ry="8" fill={color} opacity="0.3" />
      <g stroke={color} strokeWidth="3" strokeLinecap="round" opacity="0.75">
        <path d="M18 100 L10 78" />
        <path d="M30 104 L26 86" />
        <path d="M102 100 L110 78" />
        <path d="M90 104 L94 86" />
      </g>
    </g>
  );
}

/** Tuyệt chiêu bay ra phía phải theo hệ — mạnh hơn khi đã tiến hoá */
function AttackBurst({ element, power, robot }: { element: PetLine["element"]; power: 0 | 1 | 2; robot?: Robot }) {
  const c = ELEMENT_INFO[element].color;
  const k = 1.05 + power * 0.2;
  let fx: React.ReactNode;
  if (robot) {
    fx = {
      iron: (
        <g>
          <circle cx="0" cy="0" r="13" fill="#94a3b8" stroke="#334155" strokeWidth="2" strokeDasharray="5 2.5" />
          <circle cx="0" cy="0" r="5" fill="#e2e8f0" stroke="#334155" strokeWidth="1.4" />
          <path d="M-16 -8 L-32 -12 M-16 8 L-32 12 M-15 0 L-34 0" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ),
      copper: <polygon points="-18,-14 2,-4 -4,0 16,14 -2,2 4,-2" fill="#fb923c" stroke="#fde047" strokeWidth="1.8" strokeLinejoin="round" />,
      silver: (
        <g>
          <path d="M-14 -2 L14 -10 L14 10 L-14 2 Z" fill="#e0f2fe" opacity="0.9" />
          <path d="M-14 0 L16 0" stroke="#67e8f9" strokeWidth="2.5" />
          <polygon points={star(16, 0, 9)} fill="#ffffff" stroke="#67e8f9" strokeWidth="1.2" />
        </g>
      ),
      gold: (
        <g>
          <path d="M-14 0 L18 0" stroke="#fbbf24" strokeWidth="7" strokeLinecap="round" />
          <path d="M-14 0 L18 0" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points={star(20, 0, 11)} fill="#facc15" stroke="#ffffff" strokeWidth="1.4" />
        </g>
      ),
    }[robot];
  } else switch (element) {
    case "fire":
      fx = (
        <g>
          <circle cx="0" cy="0" r="14" fill="#f97316" />
          <circle cx="-3" cy="0" r="9" fill="#fde047" />
          <path d="M-14 -6 L-30 -10 M-14 6 L-30 10 M-12 0 L-32 0" stroke="#fb923c" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
      break;
    case "water":
      fx = (
        <g fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2">
          <path d="M-10 0 C -10 -12, 12 -14, 14 0 C 12 14, -10 12, -10 0 Z" />
          <circle cx="-20" cy="-8" r="4" />
          <circle cx="-24" cy="7" r="3" />
          <circle cx="20" cy="-10" r="3" />
        </g>
      );
      break;
    case "leaf":
      fx = (
        <g fill="#22c55e" stroke="#15803d" strokeWidth="1">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="10" cy="0" rx="9" ry="4" transform={`rotate(${a})`} />
          ))}
        </g>
      );
      break;
    case "spark":
      fx = <polygon points="-18,-14 2,-4 -4,0 16,14 -2,2 4,-2" fill="#facc15" stroke="#7c3aed" strokeWidth="1.6" strokeLinejoin="round" />;
      break;
    case "wind":
      fx = (
        <g fill="none" stroke={c} strokeWidth="3.5" strokeLinecap="round">
          <path d="M-24 -8 C -6 -8, 10 -10, 10 -16 C 10 -22, 0 -22, 0 -16" />
          <path d="M-28 4 C -4 4, 14 2, 16 -4" />
          <path d="M-22 14 C -6 14, 6 14, 10 10" />
        </g>
      );
      break;
    case "rock":
      fx = (
        <g fill="#a8a29e" stroke="#57534e" strokeWidth="1.4" strokeLinejoin="round">
          <polygon points="-6,-12 8,-8 10,6 -4,10 -12,0" />
          <polygon points="-24,-12 -16,-14 -14,-6 -22,-4" />
          <polygon points="-26,6 -18,4 -18,12" />
        </g>
      );
      break;
    case "star":
      fx = (
        <g>
          <polygon points={star(0, 0, 14)} fill="#facc15" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M-12 -4 L-30 -8 M-12 4 L-30 8" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
      break;
    case "dream":
      fx = (
        <g fill="#f9a8d4" stroke="#ffffff" strokeWidth="1.2">
          <circle cx="0" cy="0" r="10" opacity="0.85" />
          <circle cx="-16" cy="-10" r="5" opacity="0.7" />
          <circle cx="-20" cy="8" r="4" opacity="0.6" />
          <path d="M4 -6 A 6 6 0 1 0 4 6 A 4.5 4.5 0 1 1 4 -6 Z" fill="#fde68a" />
        </g>
      );
      break;
    case "earth":
      fx = (
        <g fill="#c2410c" stroke="#7c2d12" strokeWidth="1.4" strokeLinejoin="round">
          <polygon points="-20,16 -14,-6 -8,16" />
          <polygon points="-6,16 2,-16 10,16" fill="#ea8a5b" />
          <polygon points="12,16 17,0 22,16" />
        </g>
      );
      break;
    case "metal":
      fx = (
        <g stroke="#e2e8f0" strokeLinecap="round">
          <path d="M-18 -16 L16 14" strokeWidth="5" />
          <path d="M-18 -16 L16 14" strokeWidth="2" stroke="#475569" />
          <path d="M-6 -20 L22 4" strokeWidth="4" />
          <path d="M-6 -20 L22 4" strokeWidth="1.6" stroke="#475569" />
        </g>
      );
      break;
  }
  return (
    <g transform={`translate(104 62) scale(${k})`}>
      <g className="pet-attack-fx">{fx}</g>
    </g>
  );
}

function Face({
  mood,
  eyeY,
  eyeL,
  eyeR,
  baby,
  screen,
}: {
  mood: PetMood;
  eyeY: number;
  eyeL: number;
  eyeR: number;
  baby: boolean;
  screen?: { bg: string; ink: string };
}) {
  const DARK = screen ? screen.ink : DARK_INK;
  const mouthY = eyeY + 10;
  const ry = baby ? 5.8 : 5;
  const eye = (x: number, big = false) => (
    <g>
      <ellipse cx={x} cy={eyeY} rx={big ? 5 : 4.3} ry={big ? ry + 1 : ry} fill={DARK} />
      <circle cx={x + 1.5} cy={eyeY - 2} r={big ? 2 : 1.6} fill="#ffffff" />
      {big ? <circle cx={x - 1.5} cy={eyeY + 2} r="0.9" fill="#ffffff" /> : null}
    </g>
  );
  const arc = (x: number) => <path d={`M${x - 4.5} ${eyeY + 1.5} Q ${x} ${eyeY - 4.5} ${x + 4.5} ${eyeY + 1.5}`} stroke={DARK} strokeWidth="2.3" fill="none" strokeLinecap="round" />;
  const closed = (x: number) => <path d={`M${x - 4.5} ${eyeY} Q ${x} ${eyeY + 2.5} ${x + 4.5} ${eyeY}`} stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" />;
  const heart = (x: number) => <path d={`M${x} ${eyeY + 4} C ${x - 7} ${eyeY - 1}, ${x - 4} ${eyeY - 7}, ${x} ${eyeY - 3} C ${x + 4} ${eyeY - 7}, ${x + 7} ${eyeY - 1}, ${x} ${eyeY + 4} Z`} fill="#ec4899" />;

  let eyes: React.ReactNode;
  let brows: React.ReactNode = null;
  let mouth: React.ReactNode;
  const smile = <path d={`M55 ${mouthY - 1} Q 60 ${mouthY + 4} 65 ${mouthY - 1}`} stroke={DARK} strokeWidth="2" fill="none" strokeLinecap="round" />;
  const open = screen ? (
    <path d={`M54 ${mouthY - 2} Q 60 ${mouthY + 9} 66 ${mouthY - 2} Z`} fill={DARK} />
  ) : (
    <g>
      <path d={`M54 ${mouthY - 2} Q 60 ${mouthY + 9} 66 ${mouthY - 2} Z`} fill="#7f1d1d" />
      <ellipse cx="60" cy={mouthY + 3} rx="3" ry="1.8" fill="#fb7185" />
    </g>
  );

  switch (mood) {
    case "happy":
      eyes = <>{arc(eyeL)}{arc(eyeR)}</>;
      mouth = open;
      break;
    case "excited":
      eyes = <>{eye(eyeL, true)}{eye(eyeR, true)}</>;
      mouth = open;
      break;
    case "love":
      eyes = <>{heart(eyeL)}{heart(eyeR)}</>;
      mouth = smile;
      break;
    case "sad":
      eyes = <>{eye(eyeL)}{eye(eyeR)}</>;
      brows = (
        <g stroke={DARK} strokeWidth="1.8" strokeLinecap="round">
          <path d={`M${eyeL - 5} ${eyeY - 8} L${eyeL + 4} ${eyeY - 11}`} />
          <path d={`M${eyeR + 5} ${eyeY - 8} L${eyeR - 4} ${eyeY - 11}`} />
        </g>
      );
      mouth = <ellipse cx="60" cy={mouthY + 1} rx="2.4" ry="2" fill={DARK} />;
      break;
    case "sleepy":
      eyes = <>{closed(eyeL)}{closed(eyeR)}</>;
      mouth = <path d={`M57 ${mouthY} L63 ${mouthY}`} stroke={DARK} strokeWidth="1.8" strokeLinecap="round" />;
      break;
    case "determined":
      eyes = <>{eye(eyeL)}{eye(eyeR)}</>;
      brows = (
        <g stroke={DARK} strokeWidth="2" strokeLinecap="round">
          <path d={`M${eyeL - 5} ${eyeY - 11} L${eyeL + 4} ${eyeY - 8}`} />
          <path d={`M${eyeR + 5} ${eyeY - 11} L${eyeR - 4} ${eyeY - 8}`} />
        </g>
      );
      mouth = smile;
      break;
    case "fierce":
    case "attack": {
      eyes = <>{eye(eyeL)}{eye(eyeR)}</>;
      brows = (
        <g stroke={DARK} strokeWidth="2.8" strokeLinecap="round">
          <path d={`M${eyeL - 6} ${eyeY - 12} L${eyeL + 5} ${eyeY - 7}`} />
          <path d={`M${eyeR + 6} ${eyeY - 12} L${eyeR - 5} ${eyeY - 7}`} />
        </g>
      );
      mouth =
        mood === "attack" ? (
          <g>
            <path d={`M53 ${mouthY - 3} L67 ${mouthY - 3} Q 66 ${mouthY + 8} 60 ${mouthY + 8} Q 54 ${mouthY + 8} 53 ${mouthY - 3} Z`} fill="#7f1d1d" />
            <path d={`M54 ${mouthY - 3} L57 ${mouthY + 1} L60 ${mouthY - 3} L63 ${mouthY + 1} L66 ${mouthY - 3} Z`} fill="#ffffff" />
          </g>
        ) : (
          <g>
            <rect x="54" y={mouthY - 3} width="12" height="5.5" rx="2" fill="#ffffff" stroke={DARK} strokeWidth="1.6" />
            <path d={`M58 ${mouthY - 3} L58 ${mouthY + 2.5} M62 ${mouthY - 3} L62 ${mouthY + 2.5}`} stroke={DARK} strokeWidth="1" />
          </g>
        );
      break;
    }
    case "victory":
      eyes = (
        <g fill="#facc15" stroke={DARK} strokeWidth="1">
          <polygon points={star(eyeL, eyeY, 5.5)} />
          <polygon points={star(eyeR, eyeY, 5.5)} />
        </g>
      );
      mouth = open;
      break;
    case "dizzy": {
      const swirl = (x: number) => (
        <path
          d={`M${x} ${eyeY} m-1 0 a1 1 0 1 1 2 0 a2.5 2.5 0 1 1 -5 0 a4 4 0 1 1 8 0`}
          stroke={DARK}
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      );
      eyes = <>{swirl(eyeL)}{swirl(eyeR)}</>;
      mouth = <path d={`M55 ${mouthY + 1} Q 57.5 ${mouthY - 2} 60 ${mouthY + 1} Q 62.5 ${mouthY + 4} 65 ${mouthY + 1}`} stroke={DARK} strokeWidth="1.8" fill="none" strokeLinecap="round" />;
      break;
    }
    default:
      eyes = (
        <g className="pet-blink">
          {eye(eyeL)}
          {eye(eyeR)}
        </g>
      );
      mouth = smile;
  }

  return (
    <g>
      {screen ? (
        <g>
          <rect x={eyeL - 11} y={eyeY - 10} width={eyeR - eyeL + 22} height="27" rx="9" fill={screen.bg} stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" />
          <path d={`M${eyeL - 6} ${eyeY - 7} L${eyeL + 2} ${eyeY - 7}`} stroke="#ffffff" strokeWidth="1.4" opacity="0.35" strokeLinecap="round" />
          <circle cx={eyeL - 7} cy={eyeY + 12} r="1.6" fill="#fb7185" opacity="0.8" />
          <circle cx={eyeR + 7} cy={eyeY + 12} r="1.6" fill="#fb7185" opacity="0.8" />
        </g>
      ) : (
        <>
          <ellipse cx={eyeL - 8} cy={eyeY + 7} rx="4.5" ry="2.8" fill="#fb7185" opacity="0.45" />
          <ellipse cx={eyeR + 8} cy={eyeY + 7} rx="4.5" ry="2.8" fill="#fb7185" opacity="0.45" />
        </>
      )}
      {brows}
      {eyes}
      {mouth}
      {mood === "sleepy" ? (
        <text x="80" y={eyeY - 14} fontSize="10" fontWeight="800" fill="#64748b">
          z
        </text>
      ) : null}
      {mood === "fierce" || mood === "attack" ? (
        <g fill="#ef4444" opacity="0.9">
          <path d={`M${eyeR + 12} ${eyeY - 20} l3 5 l5 -2 l-2 5 l5 3 l-6 1 l1 5 l-4 -4 l-4 3 l1 -5 l-5 -2 l5 -2 Z`} />
        </g>
      ) : null}
      {mood === "dizzy" ? (
        <g fill="#facc15" className="pet-orbit">
          <polygon points={star(42, eyeY - 18, 3.5)} />
          <polygon points={star(78, eyeY - 18, 3.5)} />
          <polygon points={star(60, eyeY - 24, 3)} />
        </g>
      ) : null}
      {mood === "excited" || mood === "victory" ? (
        <g fill="#facc15">
          <polygon points={star(26, eyeY - 14, 4)} />
          <polygon points={star(95, eyeY - 18, 3.5)} />
        </g>
      ) : null}
    </g>
  );
}

export const CompanionSprite: React.FC<{
  line: PetLine;
  stage: 0 | 1 | 2;
  mood?: PetMood;
  size?: number;
  /** Bóng đen khi chưa gặp */
  silhouette?: boolean;
  animate?: boolean;
  className?: string;
}> = ({ line, stage, mood = "idle", size = 120, silhouette = false, animate = true, className = "" }) => {
  const uid = useId().replace(/:/g, "");
  const body = BODY[line.body];
  const T = body.top;
  const B = body.bottom;
  const [main0, inner0, accent0] = line.colors;
  const main = silhouette ? "#cbd5e1" : main0;
  const inner = silhouette ? "#cbd5e1" : inner0;
  const accent = silhouette ? "#94a3b8" : accent0;
  const scale = [0.74, 0.88, 1][stage];
  const eyeY = T + 21;
  const narrow = line.body === "bean";
  const eyeL = narrow ? 51 : 50;
  const eyeR = narrow ? 69 : 70;
  const elementColor = ELEMENT_INFO[line.element].color;
  const robot = line.robot;
  const winged = robot ? robot === "copper" && stage === 2 : stage === 2 && ["wind", "fire", "star", "dream", "spark", "metal"].includes(line.element);
  const battle = mood === "fierce" || mood === "attack";
  const showRobot = robot && !silhouette;
  /** Giọt-Bạc bay lơ lửng, không có tay chân */
  const floating = robot === "silver";

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      style={{ overflow: "visible" }}
      className={`${animate ? `pet-anim pet-anim-${mood}` : ""} ${className}`}
      role="img"
      aria-label={silhouette ? "Bạn đồng hành chưa gặp" : line.stages[stage][0]}
    >
      <defs>
        <clipPath id={`b${uid}`}>
          <path d={body.d} />
        </clipPath>
        <radialGradient id={`a${uid}`}>
          <stop offset="0" stopColor={elementColor} stopOpacity="0.35" />
          <stop offset="1" stopColor={elementColor} stopOpacity="0" />
        </radialGradient>
      </defs>
      {stage === 2 && !silhouette && !battle ? <circle cx="60" cy="70" r="56" fill={`url(#a${uid})`} /> : null}
      {battle && !silhouette ? <BattleAura color={elementColor} /> : null}
      <ellipse cx="60" cy="110" rx={28 * scale} ry="4.5" fill="#0f172a" opacity="0.12" />
      <g transform={`translate(60 ${floating ? 102 : 108}) scale(${scale}) translate(-60 -108)`}>
        {winged && !silhouette ? <Wings color={robot ? "#22d3ee" : elementColor} T={T} /> : null}
        {showRobot ? <RobotBack robot={robot} stage={stage} T={T} B={B} eyeY={eyeY} /> : null}
        <Tail kind={line.tail} B={B} main={main} inner={inner} accent={accent} />
        <Ears kind={line.ears} T={T} main={main} inner={inner} accent={accent} />
        <path d={body.d} fill={main} stroke={OUTLINE} strokeWidth="1.6" />
        <g clipPath={`url(#b${uid})`}>
          <ellipse cx="60" cy={B - 15} rx="18" ry="13" fill={inner} />
          {stage >= 1 && !silhouette && line.pattern === "spots" ? (
            <g fill={accent} opacity="0.3">
              <circle cx="38" cy={T + 38} r="4.5" />
              <circle cx="83" cy={T + 34} r="5" />
              <circle cx="76" cy={T + 50} r="3" />
            </g>
          ) : null}
          {stage >= 1 && !silhouette && line.pattern === "stripes" ? (
            <g stroke={accent} strokeWidth="2.6" opacity="0.45" strokeLinecap="round" fill="none">
              <path d={`M55 ${T + 2} L56 ${T + 9}`} />
              <path d={`M60 ${T + 1} L60 ${T + 10}`} />
              <path d={`M65 ${T + 2} L64 ${T + 9}`} />
            </g>
          ) : null}
          {stage >= 1 && !silhouette && line.pattern === "stars" ? (
            <g fill={accent} opacity="0.5">
              <polygon points={star(38, T + 40, 3.5)} />
              <polygon points={star(82, T + 44, 3)} />
            </g>
          ) : null}
          {stage >= 1 && !silhouette && line.pattern === "patch" ? <ellipse cx={eyeR} cy={eyeY} rx="9" ry="8" fill={accent} opacity="0.25" /> : null}
        </g>
        {/* Tay và chân */}
        {!floating ? (
          <>
            <ellipse cx="33" cy={eyeY + 20} rx="5" ry="8" transform={`rotate(25 33 ${eyeY + 20})`} fill={main} stroke={OUTLINE} strokeWidth="1.3" />
            <ellipse cx="87" cy={eyeY + 20} rx="5" ry="8" transform={`rotate(-25 87 ${eyeY + 20})`} fill={main} stroke={OUTLINE} strokeWidth="1.3" />
            <ellipse cx="48" cy={B - 1} rx="8" ry="4.5" fill={accent} opacity={silhouette ? 1 : 0.75} />
            <ellipse cx="72" cy={B - 1} rx="8" ry="4.5" fill={accent} opacity={silhouette ? 1 : 0.75} />
          </>
        ) : null}
        {stage >= 1 && !silhouette && !robot ? <Accessory element={line.element} T={T} big={stage === 2} /> : null}
        {showRobot ? <RobotFront robot={robot} stage={stage} T={T} B={B} eyeY={eyeY} mood={mood} /> : null}
        {!silhouette ? <Face mood={mood} eyeY={eyeY} eyeL={eyeL} eyeR={eyeR} baby={stage === 0} screen={robot ? ROBOT_SCREEN[robot] : undefined} /> : (
          <text x="60" y={eyeY + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill="#94a3b8">?</text>
        )}
        {showRobot && robot === "silver" && stage === 2 ? <SilverHelmet eyeY={eyeY} uid={uid} /> : null}
      </g>
      {mood === "attack" && !silhouette ? <AttackBurst element={line.element} power={stage} robot={robot} /> : null}
    </svg>
  );
};

/** Quả trứng: nứt dần khi gần nở */
export const EggSprite: React.FC<{ progress: number; size?: number; color?: string }> = ({ progress, size = 120, color = "#fde68a" }) => {
  const ready = progress >= 1;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={ready ? "pet-egg-ready" : "pet-egg"} role="img" aria-label={ready ? "Trứng sắp nở" : "Quả trứng"}>
      <ellipse cx="60" cy="110" rx="26" ry="4.5" fill="#0f172a" opacity="0.12" />
      <path d="M60 14 C 84 14, 94 56, 94 76 C 94 96, 80 108, 60 108 C 40 108, 26 96, 26 76 C 26 56, 36 14, 60 14 Z" fill={color} stroke="rgba(30,41,59,0.3)" strokeWidth="1.6" />
      <g fill="#ffffff" opacity="0.6">
        <circle cx="46" cy="50" r="6" />
        <circle cx="74" cy="70" r="8" />
        <circle cx="52" cy="88" r="5" />
      </g>
      <g fill="#f472b6" opacity="0.5">
        <polygon points={star(70, 40, 6)} />
        <polygon points={star(40, 72, 5)} />
      </g>
      {progress >= 0.6 ? <path d="M44 60 L52 66 L48 72 L56 78" stroke="#78350f" strokeWidth="1.8" fill="none" strokeLinecap="round" /> : null}
      {progress >= 0.85 ? <path d="M78 52 L70 58 L76 64 L68 70" stroke="#78350f" strokeWidth="1.8" fill="none" strokeLinecap="round" /> : null}
      {ready ? <path d="M34 80 L44 76 L50 84 L60 76 L70 84 L78 76 L86 80" stroke="#78350f" strokeWidth="2" fill="none" strokeLinejoin="round" /> : null}
    </svg>
  );
};

export default CompanionSprite;
