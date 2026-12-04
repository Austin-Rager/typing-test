import type { KeyTallies } from "@/types/test";

// A gap longer than this is a pause (reading ahead, thinking), not typing
// speed, so it isn't counted toward a key's average time.
export const MAX_INTERVAL_MS = 2000;

// Fewer attempts than this isn't enough to call a key weak.
export const MIN_ATTEMPTS = 5;

export type KeyInsight = {
  key: string;
  attempts: number;
  misses: number;
  errorRate: number; // 0..1
  avgMs: number | null; // null when no keystroke was timed
  score: number; // higher = weaker
};

// Spaces and newlines are part of every word, so they'd drown out the letters.
export function isTrackedKey(ch: string | undefined): ch is string {
  return ch !== undefined && ch.trim() !== "";
}

// Counts one keystroke against the key that should have been pressed.
// intervalMs is the time since the previous keystroke (null for the first).
export function recordKeystroke(
  tallies: KeyTallies,
  targetChar: string | undefined,
  correct: boolean,
  intervalMs: number | null,
): void {
  if (!isTrackedKey(targetChar)) return;
  const key = targetChar.toLowerCase();
  const tally = tallies[key] ?? { attempts: 0, misses: 0, totalMs: 0, timed: 0 };

  tally.attempts += 1;
  if (!correct) tally.misses += 1;
  if (intervalMs !== null && intervalMs >= 0 && intervalMs <= MAX_INTERVAL_MS) {
    tally.totalMs += intervalMs;
    tally.timed += 1;
  }
  tallies[key] = tally;
}

// Turns raw totals into per-key rates plus a weakness score. A key's score is
// its miss rate, plus a smaller penalty for being slower than your average key.
export function summarizeKeys(tallies: KeyTallies): KeyInsight[] {
  const entries = Object.entries(tallies).filter(([, t]) => t.attempts > 0);

  const totalMs = entries.reduce((sum, [, t]) => sum + t.totalMs, 0);
  const totalTimed = entries.reduce((sum, [, t]) => sum + t.timed, 0);
  const overallAvg = totalTimed > 0 ? totalMs / totalTimed : null;

  return entries.map(([key, t]) => {
    const errorRate = t.misses / t.attempts;
    const avgMs = t.timed > 0 ? t.totalMs / t.timed : null;
    const slowness =
      avgMs !== null && overallAvg !== null && overallAvg > 0
        ? Math.max(0, avgMs / overallAvg - 1)
        : 0;
    return {
      key,
      attempts: t.attempts,
      misses: t.misses,
      errorRate,
      avgMs,
      score: errorRate + slowness * 0.25,
    };
  });
}

// The weakest keys with enough attempts to judge, weakest first. Keys with a
// zero score (never missed, not slow) aren't weak, so they're left out.
export function pickWeakKeys(
  insights: KeyInsight[],
  count = 5,
  minAttempts = MIN_ATTEMPTS,
): KeyInsight[] {
  return insights
    .filter((k) => k.attempts >= minAttempts && k.score > 0)
    .sort((a, b) => b.score - a.score || b.attempts - a.attempts)
    .slice(0, count);
}

// Letters from the weak keys, for a drill. Punctuation can't be drilled with
// a word list, so it's skipped.
export function drillKeysFrom(weak: KeyInsight[]): string {
  return weak
    .map((k) => k.key)
    .filter((key) => /^[a-z]$/.test(key))
    .join("");
}

// The keys missed most in one test, for the results screen.
export function mostMissed(tallies: KeyTallies, count = 3): string[] {
  return Object.entries(tallies)
    .filter(([, t]) => t.misses > 0)
    .sort(([, a], [, b]) => b.misses - a.misses)
    .slice(0, count)
    .map(([key]) => key);
}

export type HeatMetric = "accuracy" | "speed";

// How "hot" each key is (0..1) relative to your other keys, for the heatmap.
// Accuracy: miss rate compared with your worst key. Speed: where the key's
// average time falls between your fastest and slowest key. Keys without
// enough attempts are left out.
export function heatIntensities(
  insights: KeyInsight[],
  metric: HeatMetric,
  minAttempts = MIN_ATTEMPTS,
): Record<string, number> {
  const usable = insights.filter((k) => k.attempts >= minAttempts);
  const result: Record<string, number> = {};

  if (metric === "accuracy") {
    const worst = Math.max(0, ...usable.map((k) => k.errorRate));
    for (const k of usable) result[k.key] = worst > 0 ? k.errorRate / worst : 0;
    return result;
  }

  const timed = usable.filter((k) => k.avgMs !== null);
  const times = timed.map((k) => k.avgMs as number);
  const fastest = Math.min(...times);
  const slowest = Math.max(...times);
  for (const k of timed) {
    result[k.key] =
      slowest > fastest ? ((k.avgMs as number) - fastest) / (slowest - fastest) : 0;
  }
  return result;
}
