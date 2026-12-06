import type { LearnerProgress, LevelRankInfo } from "@/types/app";

export const MAX_LEVEL = 100;

/**
 * Tính lượng XP cần để thăng từ cấp `level` lên `level + 1` (1 <= level <= 99).
 * Level 1 cần 100 XP, sau đó tăng dần: tổng ~640 XP để lên Lv5, ~2.800 XP lên Lv10,
 * ~14.000 XP lên Lv20, ~36.000 XP lên Lv30, ~120.000 XP lên Lv50.
 */
export function getXpRequiredForStep(level: number): number {
  if (level >= MAX_LEVEL) return 0;
  const clamped = Math.max(1, Math.min(MAX_LEVEL - 1, Math.floor(level)));
  return Math.floor(100 + 30 * Math.pow(clamped - 1, 1.35));
}

/**
 * Tổng XP tích lũy tối thiểu để đạt tới cấp `targetLevel` (1..100).
 */
export function getCumulativeXpForLevel(targetLevel: number): number {
  const clamped = Math.max(1, Math.min(MAX_LEVEL, Math.floor(targetLevel)));
  let total = 0;
  for (let lvl = 1; lvl < clamped; lvl++) {
    total += getXpRequiredForStep(lvl);
  }
  return total;
}

export function getRankTitleForLevel(level: number): {
  titleVi: string;
  subtitleVi: string;
} {
  if (level >= 100) {
    return {
      titleVi: "Huyền Thoại Đảo Từ Vựng",
      subtitleVi: "Đỉnh cao cấp độ 100 — Bậc thầy chinh phục đại dương tri thức!",
    };
  }
  if (level >= 90) {
    return {
      titleVi: "Thủ Lĩnh Quần Đảo Tinh Tú",
      subtitleVi: "Vốn từ tiếng Anh tỏa sáng rực rỡ khắp đại dương!",
    };
  }
  if (level >= 80) {
    return {
      titleVi: "Bậc Thầy Ngôn Ngữ Năm Châu",
      subtitleVi: "Tự tin giao tiếp và thấu hiểu mọi chân trời mới!",
    };
  }
  if (level >= 70) {
    return {
      titleVi: "Đô Đốc Ngân Hà Tri Thức",
      subtitleVi: "Dẫn đầu đoàn thuyền khám phá tri thức sâu rộng!",
    };
  }
  if (level >= 60) {
    return {
      titleVi: "Thuyền Trưởng Ánh Sao",
      subtitleVi: "Vững tay lái vượt qua mọi thử thách ngữ pháp và từ vựng!",
    };
  }
  if (level >= 50) {
    return {
      titleVi: "Thuyền Phó Đại Dương Xanh",
      subtitleVi: "Đã đi qua một nửa chặng đường 100 cấp độ!",
    };
  }
  if (level >= 40) {
    return {
      titleVi: "Kỵ Sĩ Hải Đăng Vàng",
      subtitleVi: "Kiên trì tỏa sáng với thói quen học tập tuyệt vời!",
    };
  }
  if (level >= 30) {
    return {
      titleVi: "Thợ Săn Kho Báu Từ Vựng",
      subtitleVi: "Sổ tay kho báu ngày càng đầy ắp từ hay!",
    };
  }
  if (level >= 20) {
    return {
      titleVi: "Nhà Thám Hiểm San Hô",
      subtitleVi: "Đã quen thuộc với nhiều hòn đảo chủ đề thú vị!",
    };
  }
  if (level >= 10) {
    return {
      titleVi: "Hoa Tiêu Sóng Biển",
      subtitleVi: "Định hướng từ vựng nhanh nhạy và chính xác!",
    };
  }
  return {
    titleVi: "Tân Thủy Thủ Ánh Sao",
    subtitleVi: "Căng buồm ra khơi bắt đầu chuyến phiêu lưu tiếng Anh!",
  };
}

export function calculateLevelInfo(totalXp: number): LevelRankInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remainingXp = safeXp;

  while (level < MAX_LEVEL) {
    const needed = getXpRequiredForStep(level);
    if (remainingXp >= needed) {
      remainingXp -= needed;
      level += 1;
    } else {
      break;
    }
  }

  const { titleVi, subtitleVi } = getRankTitleForLevel(level);
  if (level >= MAX_LEVEL) {
    return {
      level: MAX_LEVEL,
      titleVi,
      subtitleVi,
      currentLevelXp: 0,
      xpNeededForNext: 0,
      progressPercent: 100,
      totalXp: safeXp,
    };
  }

  const xpNeededForNext = getXpRequiredForStep(level);
  const progressPercent = Math.min(
    100,
    Math.round((remainingXp / xpNeededForNext) * 100)
  );

  return {
    level,
    titleVi,
    subtitleVi,
    currentLevelXp: remainingXp,
    xpNeededForNext,
    progressPercent,
    totalXp: safeXp,
  };
}

export interface BadgeDefinition {
  id: string;
  nameVi: string;
  descriptionVi: string;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first-lookup",
    nameVi: "La Bàn Khởi Động",
    descriptionVi: "Tra cứu từ tiếng Anh đầu tiên trên đảo.",
  },
  {
    id: "word-collector-10",
    nameVi: "Rương Bạc Từ Vựng",
    descriptionVi: "Tra cứu đạt mốc 10 từ vựng.",
  },
  {
    id: "flashcard-hero",
    nameVi: "Bậc Thầy Lật Thẻ",
    descriptionVi: "Hoàn thành 10 lượt ôn thẻ 3D Flashcard.",
  },
  {
    id: "game-champion",
    nameVi: "Ngôi Sao Mini-Game",
    descriptionVi: "Chiến thắng thử thách trò chơi từ vựng đầu tiên.",
  },
  {
    id: "sentence-builder",
    nameVi: "Cây Bút Sáng Tạo",
    descriptionVi: "Tự đặt câu tiếng Anh và được Cáo Sao AI chấm điểm.",
  },
  {
    id: "streak-3",
    nameVi: "Ngọn Lửa Bền Bỉ",
    descriptionVi: "Duy trì chuỗi 3 ngày học liên tiếp.",
  },
  {
    id: "boss-slayer",
    nameVi: "Kiếm Sĩ Hạ Boss",
    descriptionVi: "Hạ gục Boss đầu tiên trong Đấu Trường.",
  },
  {
    id: "boss-master",
    nameVi: "Vua Săn Boss",
    descriptionVi: "Hạ gục Boss ở 5 hòn đảo hoặc bài học khác nhau.",
  },
  {
    id: "streak-7",
    nameVi: "Ngọn Đuốc Một Tuần",
    descriptionVi: "Duy trì chuỗi 7 ngày học liên tiếp.",
  },
  {
    id: "level-10",
    nameVi: "Hoa Tiêu Cấp 10",
    descriptionVi: "Chạm mốc Level 10 trên hành trình 100 cấp độ.",
  },
  {
    id: "level-50",
    nameVi: "Thuyền Phó Cấp 50",
    descriptionVi: "Chinh phục nửa chặng đường Level 50!",
  },
  {
    id: "level-100",
    nameVi: "Vương Miện Cấp 100",
    descriptionVi: "Đạt đỉnh cao Level 100 Huyền Thoại Đảo Từ Vựng!",
  },
];

export function evaluateUnlockedBadges(progress: LearnerProgress): string[] {
  const badges = new Set<string>(progress.unlockedBadges);
  if (progress.wordsLookedUp >= 1) badges.add("first-lookup");
  if (progress.wordsLookedUp >= 10) badges.add("word-collector-10");
  if (progress.flashcardsReviewed >= 10) badges.add("flashcard-hero");
  if (progress.gamesWon >= 1) badges.add("game-champion");
  if (progress.sentencesChecked >= 1) badges.add("sentence-builder");
  if (progress.streakDays >= 3) badges.add("streak-3");
  if ((progress.bossDefeated?.length ?? 0) >= 1) badges.add("boss-slayer");
  if ((progress.bossDefeated?.length ?? 0) >= 5) badges.add("boss-master");
  if (progress.streakDays >= 7) badges.add("streak-7");
  if (progress.level >= 10) badges.add("level-10");
  if (progress.level >= 50) badges.add("level-50");
  if (progress.level >= 100) badges.add("level-100");
  return Array.from(badges);
}
