// Shared browser speech-recognition helpers (Chrome / Edge Web Speech API).

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  length: number;
}

interface SpeechRecognitionEventLike {
  results: {
    0: SpeechRecognitionResultLike;
    length: number;
  };
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function normalizeSpeech(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function computeSimilarityScore(target: string, spoken: string): number {
  const a = normalizeSpeech(target);
  const b = normalizeSpeech(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0)
  );

  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  const distance = dp[a.length][b.length];
  const maxLen = Math.max(a.length, b.length);
  return Math.max(0, Math.round(((maxLen - distance) / maxLen) * 100));
}

export function getSpeechRecognition(): (new () => SpeechRecognitionInstance) | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognition() !== null;
}

/**
 * Listen once in English. Calls onResult with the transcript, or onError when
 * the mic is blocked / nothing was heard. Returns a stop function.
 */
export function listenOnce(handlers: {
  onResult: (transcript: string) => void;
  onError: () => void;
  onEnd?: () => void;
}): (() => void) | null {
  const SpeechRec = getSpeechRecognition();
  if (!SpeechRec) return null;
  const recognition = new SpeechRec();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  let gotResult = false;
  recognition.onresult = (event) => {
    gotResult = true;
    handlers.onResult(event.results[0]?.[0]?.transcript ?? "");
  };
  recognition.onerror = () => {
    if (!gotResult) handlers.onError();
  };
  recognition.onend = () => {
    handlers.onEnd?.();
  };
  recognition.start();
  return () => recognition.stop();
}
