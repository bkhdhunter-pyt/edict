"use client";

import React, { useId } from "react";
import { ELEMENT_INFO, petArtSrc, type PetLine } from "@/data/companions";
import { findShopItem } from "@/data/petShop";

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


function star(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return pts.join(" ");
}


type Robot = NonNullable<PetLine["robot"]>;

/** Dấu cảm xúc vẽ quanh đầu (tranh vẽ có nét mặt cố định nên cảm xúc hiện bằng biểu tượng) */
function MoodMarks({ mood }: { mood: PetMood }) {
  switch (mood) {
    case "love":
      return (
        <g fill="#f43f5e" className="pet-mark">
          <path d="M96 22 c-3 -5 -10 -3 -9 3 c1 4 9 9 9 9 s8 -5 9 -9 c1 -6 -6 -8 -9 -3 Z" />
          <path d="M20 30 c-2 -3.5 -7 -2 -6.5 2 c0.7 3 6.5 6.5 6.5 6.5 s5.8 -3.5 6.5 -6.5 c0.5 -4 -4.5 -5.5 -6.5 -2 Z" opacity="0.8" />
        </g>
      );
    case "sad":
      return <path d="M98 26 C 98 26, 91 36, 91 40 a7 7 0 0 0 14 0 C 105 36, 98 26, 98 26 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.2" className="pet-mark" />;
    case "sleepy":
      return (
        <g fill="#6366f1" fontWeight="900" fontFamily="system-ui, sans-serif" className="pet-mark">
          <text x="88" y="30" fontSize="15">Z</text>
          <text x="100" y="18" fontSize="11">z</text>
          <text x="108" y="9" fontSize="8">z</text>
        </g>
      );
    case "happy":
    case "excited":
    case "victory":
      return (
        <g fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" className="pet-mark">
          <polygon points={star(18, 26, 6)} />
          <polygon points={star(102, 18, 7)} />
          {mood !== "happy" ? <polygon points={star(108, 44, 4.5)} /> : null}
        </g>
      );
    case "determined":
      return (
        <g stroke="#f97316" strokeWidth="3.2" strokeLinecap="round" className="pet-mark">
          <path d="M96 16 L100 28" />
          <path d="M106 20 L104 31" />
          <path d="M86 18 L94 29" />
        </g>
      );
    case "dizzy":
      return (
        <g fill="#facc15" className="pet-orbit">
          <polygon points={star(44, 12, 4.5)} />
          <polygon points={star(76, 12, 4.5)} />
          <polygon points={star(60, 4, 4)} />
        </g>
      );
    default:
      return null;
  }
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
  /** Đồ đang đeo (mã món trong Cửa hàng) */
  gear?: { hat?: string; held?: string };
}> = ({ line, stage, mood = "idle", size = 120, silhouette = false, animate = true, className = "", gear }) => {
  const hat = gear?.hat ? findShopItem(gear.hat)?.emoji : undefined;
  const held = gear?.held ? findShopItem(gear.held)?.emoji : undefined;
  const uid = useId().replace(/:/g, "");
  const elementColor = ELEMENT_INFO[line.element].color;
  const battle = mood === "fierce" || mood === "attack";
  const [vi] = line.stages[stage];
  // Dạng bé nhỏ hơn một chút để thấy rõ là "lớn lên" khi tiến hoá
  const box = [92, 104, 116][stage];
  const x = 60 - box / 2;
  const y = 112 - box;

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      style={{ overflow: "visible" }}
      className={`${animate ? `pet-anim pet-anim-${mood}` : ""} ${className}`}
      role="img"
      aria-label={silhouette ? "Bạn đồng hành chưa gặp" : vi}
    >
      <defs>
        <radialGradient id={`a${uid}`}>
          <stop offset="0" stopColor={elementColor} stopOpacity="0.35" />
          <stop offset="1" stopColor={elementColor} stopOpacity="0" />
        </radialGradient>
        {silhouette ? (
          <filter id={`s${uid}`}>
            <feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.66  0 0 0 0 0.74  0 0 0 1 0" />
          </filter>
        ) : null}
      </defs>
      {stage === 2 && !silhouette && !battle ? <circle cx="60" cy="66" r="58" fill={`url(#a${uid})`} /> : null}
      {battle && !silhouette ? <BattleAura color={elementColor} /> : null}
      <ellipse cx="60" cy="111" rx={box * 0.3} ry="4.5" fill="#0f172a" opacity="0.12" />
      <image
        href={petArtSrc(line.id, stage, size <= 80)}
        x={x}
        y={y}
        width={box}
        height={box}
        preserveAspectRatio="xMidYMax meet"
        filter={silhouette ? `url(#s${uid})` : undefined}
        style={{ imageRendering: "auto" }}
      />
      {!silhouette && held ? (
        <text x={60 + box * 0.36} y="110" fontSize={box * 0.25} textAnchor="middle" className="pet-gear">
          {held}
        </text>
      ) : null}
      {!silhouette && hat ? (
        <text x="60" y={y + box * 0.36} fontSize={box * 0.26} textAnchor="middle" transform={`rotate(-10 60 ${y + box * 0.28})`} className="pet-gear">
          {hat}
        </text>
      ) : null}
      {silhouette ? (
        <text x="60" y="70" textAnchor="middle" fontSize="26" fontWeight="800" fill="#ffffff" opacity="0.9">?</text>
      ) : (
        <MoodMarks mood={mood} />
      )}
      {mood === "attack" && !silhouette ? <AttackBurst element={line.element} power={stage} robot={line.robot} /> : null}
    </svg>
  );
};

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
