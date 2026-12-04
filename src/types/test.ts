export type Mode = "timed" | "words";
export type QuoteLength = "medium" | "long";
// "drill" is a weak-key practice text, started from the Insights tab.
export type TextStyleOption = "random" | "quote" | "code" | "custom" | "drill";

export type TestConfig = {
  mode: Mode;
  time: number; // seconds, used when mode is "timed"
  wordCount: number; // used when mode is "words"
  quoteLength: QuoteLength;
  textStyle: TextStyleOption;
  textId?: number; // only set when textStyle is "custom"
  drillKeys?: string; // only set when textStyle is "drill", e.g. "qzp"
};

export type TestStats = {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  correctChars: number;
  characters: number;
  elapsedMs: number;
};

// A finished test as stored in the test_results table.
export type TestResult = TestStats &
  TestConfig & {
    id: number;
    configKey: string;
    createdAt: number; // ms since epoch
    avgMotion: number | null; // gyroscope rad/s; null if not measured
    ghostWpm: number | null; // WPM of the ghost raced; null if not a race
  };

export type CustomTextType = "quote" | "code";

// A user-added text from the custom_texts table.
export type CustomText = {
  id: number;
  title: string;
  body: string;
  type: CustomTextType;
  bestWpm: number | null; // null until the text has been practiced
  createdAt: number; // ms since epoch
};

// Per-key counts for one test. Keys are lowercase target characters.
export type KeyTally = {
  attempts: number; // times this key was the next character to type
  misses: number; // times something else was typed instead
  totalMs: number; // summed time since the previous keystroke
  timed: number; // keystrokes counted in totalMs (pauses are left out)
};

export type KeyTallies = Record<string, KeyTally>;

// [ms since the first keystroke, characters typed at that moment]
export type GhostPoint = [number, number];

// The best run for one config, replayed as the ghost cursor.
export type GhostRun = {
  configKey: string;
  resultId: number;
  wpm: number;
  targetText: string;
  timeline: GhostPoint[];
  createdAt: number;
};
