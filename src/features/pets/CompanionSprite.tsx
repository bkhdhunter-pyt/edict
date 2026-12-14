"use client";

import React, { useId } from "react";
import { ELEMENT_INFO, type PetLine } from "@/data/companions";

export type PetMood = "idle" | "happy" | "excited" | "sad" | "sleepy" | "determined" | "love";

const DARK = "#1e293b";
const OUTLINE = "rgba(30,41,59,0.32)";

const BODY: Record<PetLine["body"], { top: number; bottom: number; d: string }> = {
  round: { top: 43, bottom: 101, d: "M60 43 C 80 43, 91 56, 91 72 C 91 90, 78 101, 60 101 C 42 101, 29 90, 29 72 C 29 56, 40 43, 60 43 Z" },
  bean: { top: 36, bottom: 102, d: "M60 36 C 79 36, 87 52, 87 69 C 87 90, 76 102, 60 102 C 44 102, 33 90, 33 69 C 33 52, 41 36, 60 36 Z" },
  pear: { top: 38, bottom: 103, d: "M60 38 C 80 38, 90 64, 90 82 C 90 98, 76 103, 60 103 C 44 103, 30 98, 30 82 C 30 64, 40 38, 60 38 Z" },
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
  }
  return <g transform={tr}>{el}</g>;
}

function Wings({ color, T }: { color: string; T: number }) {
  return (
    <g fill={color} opacity="0.72" stroke="#ffffff" strokeWidth="1.5" className="pet-wings">
      <path d={`M34 ${T + 30} C 10 ${T + 6}, 4 ${T + 36}, 18 ${T + 46} C 22 ${T + 50}, 30 ${T + 46}, 34 ${T + 40} Z`} />
      <path d={`M86 ${T + 30} C 110 ${T + 6}, 116 ${T + 36}, 102 ${T + 46} C 98 ${T + 50}, 90 ${T + 46}, 86 ${T + 40} Z`} />
    </g>
  );
}

function Face({ mood, eyeY, eyeL, eyeR, baby }: { mood: PetMood; eyeY: number; eyeL: number; eyeR: number; baby: boolean }) {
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
  const open = (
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
      <ellipse cx={eyeL - 8} cy={eyeY + 7} rx="4.5" ry="2.8" fill="#fb7185" opacity="0.45" />
      <ellipse cx={eyeR + 8} cy={eyeY + 7} rx="4.5" ry="2.8" fill="#fb7185" opacity="0.45" />
      {brows}
      {eyes}
      {mouth}
      {mood === "sleepy" ? (
        <text x="80" y={eyeY - 14} fontSize="10" fontWeight="800" fill="#64748b">
          z
        </text>
      ) : null}
      {mood === "excited" ? (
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
  const winged = stage === 2 && ["wind", "fire", "star", "dream", "spark"].includes(line.element);

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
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
      {stage === 2 && !silhouette ? <circle cx="60" cy="70" r="56" fill={`url(#a${uid})`} /> : null}
      <ellipse cx="60" cy="110" rx={28 * scale} ry="4.5" fill="#0f172a" opacity="0.12" />
      <g transform={`translate(60 108) scale(${scale}) translate(-60 -108)`}>
        {winged && !silhouette ? <Wings color={elementColor} T={T} /> : null}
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
        <ellipse cx="33" cy={eyeY + 20} rx="5" ry="8" transform={`rotate(25 33 ${eyeY + 20})`} fill={main} stroke={OUTLINE} strokeWidth="1.3" />
        <ellipse cx="87" cy={eyeY + 20} rx="5" ry="8" transform={`rotate(-25 87 ${eyeY + 20})`} fill={main} stroke={OUTLINE} strokeWidth="1.3" />
        <ellipse cx="48" cy={B - 1} rx="8" ry="4.5" fill={accent} opacity={silhouette ? 1 : 0.75} />
        <ellipse cx="72" cy={B - 1} rx="8" ry="4.5" fill={accent} opacity={silhouette ? 1 : 0.75} />
        {stage >= 1 && !silhouette ? <Accessory element={line.element} T={T} big={stage === 2} /> : null}
        {!silhouette ? <Face mood={mood} eyeY={eyeY} eyeL={eyeL} eyeR={eyeR} baby={stage === 0} /> : (
          <text x="60" y={eyeY + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill="#94a3b8">?</text>
        )}
      </g>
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
