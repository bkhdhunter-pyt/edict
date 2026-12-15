export type CefrLevel = "A1" | "A2" | "B1";

export type EncouragementCategory =
  | "thinkers"
  | "growth"
  | "motivation"
  | "wisdom"
  | "achievement";

export interface EncouragementQuote {
  id: number;
  category: EncouragementCategory;
  categoryLabelVi: string;
  english: string;
  author?: string;
  vietnamese: string;
}

export interface WordExample {
  en: string;
  vi: string;
}

export interface WordEntry {
  word: string;
  ipaUk: string;
  ipaUs: string;
  partOfSpeech: string;
  meaningVi: string;
  explanationVi: string;
  /** Từ tra bằng AI có thể khó hơn B1 (từ chuyên ngành, học thuật) */
  cefr: CefrLevel | "B2" | "C1" | "C2";
  examples: WordExample[];
  synonyms: string[];
  antonyms: string[];
  wordFamily: string[];
  mnemonicVi: string;
  topicId?: string;
  /** Từ ở dạng rút gọn (chưa có đồng nghĩa, họ từ, mẹo nhớ) — bấm "Học sâu" để AI bổ sung */
  isLite?: boolean;
  /** Hình minh hoạ emoji (từ vựng tiểu học) */
  emoji?: string;
  /** Lời giải do AI viết riêng cho bé tiểu học (lớp 3–5) */
  forPrimary?: boolean;
  /** AI hiểu từ được gõ thế nào: đúng y nguyên, sửa chính tả, dịch từ tiếng Việt */
  matchType?: "exact" | "corrected" | "translated";
  /** Ghi chú cách dùng: tiếng lóng, từ chuyên ngành, từ mới trên mạng... */
  usageNote?: string;
}

export interface IslandTopic {
  id: string;
  nameVi: string;
  nameEn: string;
  cefr: CefrLevel;
  descriptionVi: string;
  themeColor: "sky" | "amber" | "emerald" | "violet" | "rose" | "cyan" | "orange" | "indigo";
  iconName:
    | "GraduationCap"
    | "HeartHandshake"
    | "Cpu"
    | "Leaf"
    | "Trophy"
    | "Compass"
    | "Utensils"
    | "Rocket";
  words: WordEntry[];
  /** Chỉ có ở bộ từ theo SGK */
  grade?: number;
  unitNo?: number;
}

export interface SavedWordItem {
  entry: WordEntry;
  savedAt: number;
  isHard: boolean;
  srsStage: number; // 0 = mới lưu, 1..5 = các bậc nhớ lâu
  nextReviewAt: number;
  reviewCount: number;
}

export interface SentenceCheckResult {
  isCorrect: boolean;
  score: number;
  correctedSentence: string;
  feedbackVi: string;
  grammarTipVi: string;
  betterAlternative: string;
}

export interface GrammarChatReply {
  answerVi: string;
  formula?: string;
  examples: WordExample[];
  quickTipVi: string;
}

export interface LearnerProgress {
  explorerName: string;
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  wordsLookedUp: number;
  flashcardsReviewed: number;
  gamesWon: number;
  sentencesChecked: number;
  soundEnabled: boolean;
  islandStars: Record<string, number>;
  unlockedBadges: string[];
  /** Nhiệm vụ hằng ngày */
  dailyQuest: DailyQuestState;
  /** Số "Băng Giữ Lửa" — tự dùng để giữ chuỗi khi lỡ quên học */
  streakFreezes: number;
  /** Ngày gần nhất Băng Giữ Lửa được dùng (để báo cho em biết) */
  lastFreezeUsedDate?: string;
  /** Các đảo/Unit đã hạ Boss */
  bossDefeated: string[];
  /** Trang phục Cáo Sao đang mặc */
  outfit: string;
  /** XP kiếm được trong tuần hiện tại (tính lại mỗi thứ Hai) */
  weeklyXp: number;
  /** Ngày thứ Hai đầu tuần (YYYY-MM-DD) mà weeklyXp đang tính */
  weekKey: string;
  /** Lịch sử nhận điểm theo hoạt động: [số lần đã nhận điểm, ngày gần nhất] */
  xpHistory?: Record<string, [number, string]>;
  /** Ngày gần nhất thực sự học (có nhận XP) */
  lastStudyDate?: string;
  /** Ngày gần nhất đã kiểm tra trừ điểm vắng học */
  decayCheckedDate?: string;
  /** Điểm cao nhất (%) từng phần bài học: "g3-u1:vocab" → 90 */
  lessonScores?: Record<string, number>;
  /** Sổ lỗi sai: các câu bé làm sai trong bài học, ôn lại tới khi đúng */
  mistakes?: MistakeEntry[];
  /** XP kiếm được theo ngày (giữ 30 ngày gần nhất) cho trang Phụ huynh */
  studyLog?: Record<string, number>;
  /** Tổng số ngày đã mở Rương Kho Báu (Mốc chăm chỉ, mở trang phục thưởng) */
  chestDays?: number;
  /** Số phút học thật theo ngày (giữ 30 ngày) — đồng hồ nghỉ giải lao */
  studyMinutes?: Record<string, number>;
  /** Truyện chọn lối đã mở Kết thúc vàng */
  storiesBest?: string[];
  /** Số lần học Từ Của Ngày (thử thách Bạn đồng hành) */
  wordOfDayCount?: number;
  /** Ngày đã hoàn thành thẻ Khám phá / ôn tập tuần (giữ 60 ngày) */
  exploreDone?: string[];
  /** Nhật ký biết ơn (giữ 60 trang gần nhất) */
  gratitude?: GratitudeEntry[];
  /** Lần trừ điểm gần nhất (để báo cho bé) */
  lastDecay?: { date: string; amount: number; days: number };
}

export interface GratitudeEntry {
  date: string;
  text: string;
  /** Câu đã được Cáo Sao sửa nhẹ (nếu có) */
  corrected?: string;
  praise?: string;
  tip?: string;
}

export interface DailyQuestState {
  date: string;
  lookups: number;
  flashcards: number;
  games: number;
  chestClaimed: boolean;
  wordOfDayDone: boolean;
  /** Số lần làm các thử thách khác trong ngày (khám phá, bài học, học bài...) */
  extra?: Partial<Record<string, number>>;
}

export interface LevelRankInfo {
  level: number;
  titleVi: string;
  subtitleVi: string;
  currentLevelXp: number;
  xpNeededForNext: number;
  progressPercent: number;
  totalXp: number;
}

export interface MistakeEntry {
  /** Mã ổn định của câu hỏi */
  id: string;
  unitId: string;
  part: string;
  q: import("@/features/lessons/exercises").Question;
  /** Số lần làm sai */
  wrong: number;
  /** Ngày sai gần nhất */
  at: string;
}
