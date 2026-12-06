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
  cefr: CefrLevel;
  examples: WordExample[];
  synonyms: string[];
  antonyms: string[];
  wordFamily: string[];
  mnemonicVi: string;
  topicId?: string;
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
