"use client";

import type { LearnerProgress, LevelRankInfo } from "@/types/app";

function loadSvgAsImage(svg: SVGSVGElement): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    try {
      const clone = svg.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", "240");
      clone.setAttribute("height", "240");
      const data = new XMLSerializer().serializeToString(clone);
      const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data)}`;
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Vẽ "Thẻ Thành Tích" (1080x1080) và tải về máy dưới dạng ảnh PNG.
 * mascotSvg: phần tử SVG Cáo Sao đang hiển thị (để chèn vào ảnh).
 */
export async function downloadAchievementCard(
  progress: LearnerProgress,
  levelInfo: LevelRankInfo,
  mascotSvg: SVGSVGElement | null
): Promise<void> {
  const size = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Nền trời sao
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#0c4a6e");
  bg.addColorStop(0.55, "#1e3a8a");
  bg.addColorStop(1, "#312e81");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const x = (i * 157) % size;
    const y = (i * 263) % size;
    ctx.fillStyle = i % 3 === 0 ? "#fde68a" : "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(x, y, (i % 4) + 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thẻ chính
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  roundRect(ctx, 80, 80, size - 160, size - 160, 56);
  ctx.fill();

  const font = (weight: number, px: number) =>
    `${weight} ${px}px "Baloo 2", "Nunito", system-ui, sans-serif`;
  ctx.textAlign = "center";

  ctx.fillStyle = "#0369a1";
  ctx.font = font(800, 44);
  ctx.fillText("eDict Ánh Sao · Thẻ Thành Tích", size / 2, 170);

  const mascot = mascotSvg ? await loadSvgAsImage(mascotSvg) : null;
  if (mascot) ctx.drawImage(mascot, size / 2 - 120, 195, 240, 240);

  ctx.fillStyle = "#0f172a";
  ctx.font = font(800, 60);
  ctx.fillText(progress.explorerName, size / 2, 500);

  // Huy hiệu Level
  ctx.fillStyle = "#fbbf24";
  roundRect(ctx, size / 2 - 230, 530, 460, 96, 48);
  ctx.fill();
  ctx.fillStyle = "#451a03";
  ctx.font = font(800, 54);
  ctx.fillText(`LEVEL ${levelInfo.level} / 100`, size / 2, 596);

  ctx.fillStyle = "#0369a1";
  ctx.font = font(700, 38);
  ctx.fillText(levelInfo.titleVi, size / 2, 680);

  // Ô số liệu
  const stats: Array<[string, string]> = [
    [`${progress.xp}`, "Tổng XP"],
    [`${progress.streakDays}🔥`, "Ngày liên tiếp"],
    [`${progress.wordsLookedUp}`, "Từ đã tra"],
    [`${progress.bossDefeated.length}👑`, "Boss đã hạ"],
  ];
  const boxW = 190;
  const gap = 20;
  const startX = (size - (boxW * 4 + gap * 3)) / 2;
  stats.forEach(([value, label], i) => {
    const x = startX + i * (boxW + gap);
    ctx.fillStyle = "#e0f2fe";
    roundRect(ctx, x, 720, boxW, 150, 28);
    ctx.fill();
    ctx.fillStyle = "#0c4a6e";
    ctx.font = font(800, 50);
    ctx.fillText(value, x + boxW / 2, 795);
    ctx.fillStyle = "#475569";
    ctx.font = font(700, 26);
    ctx.fillText(label, x + boxW / 2, 842);
  });

  ctx.fillStyle = "#64748b";
  ctx.font = font(600, 28);
  const today = new Date().toLocaleDateString("vi-VN");
  ctx.fillText(`Học tiếng Anh mỗi ngày · ${today}`, size / 2, 940);

  const link = document.createElement("a");
  link.download = `edict-thanh-tich-level-${levelInfo.level}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
