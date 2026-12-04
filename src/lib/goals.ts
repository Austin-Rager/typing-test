export type GoalType = "tests" | "minutes";

// One finished test, as far as goals are concerned.
export type Activity = { id: number; createdAt: number; elapsedMs: number };

export type DayTotal = { tests: number; ms: number };

export type StreakInfo = { current: number; best: number };

export const GOAL_OPTIONS: Record<GoalType, number[]> = {
  tests: [3, 5, 10],
  minutes: [5, 10, 15],
};

export const DEFAULT_GOAL_TARGET: Record<GoalType, number> = {
  tests: 5,
  minutes: 10,
};

// Local calendar day, e.g. "2026-12-04". Local time so a streak follows the
// user's own midnight, not UTC's.
export function dayKey(date: Date | number): string {
  const d = typeof date === "number" ? new Date(date) : date;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function groupByDay(activity: Activity[]): Map<string, DayTotal> {
  const days = new Map<string, DayTotal>();
  for (const a of activity) {
    const key = dayKey(a.createdAt);
    const total = days.get(key) ?? { tests: 0, ms: 0 };
    total.tests += 1;
    total.ms += a.elapsedMs;
    days.set(key, total);
  }
  return days;
}

// Progress in the goal's own unit: tests taken, or whole minutes typed.
export function goalValue(total: DayTotal | undefined, type: GoalType): number {
  if (!total) return 0;
  return type === "tests" ? total.tests : Math.floor(total.ms / 60000);
}

export function isGoalMet(
  total: DayTotal | undefined,
  type: GoalType,
  target: number,
): boolean {
  return goalValue(total, type) >= target;
}

// Current streak: days in a row the goal was met, ending today. If today's
// goal isn't met yet the streak isn't broken, so counting starts at yesterday.
// Best streak: the longest run of met days ever.
export function computeStreak(
  days: Map<string, DayTotal>,
  type: GoalType,
  target: number,
  today: Date = new Date(),
): StreakInfo {
  const met = (date: Date) => isGoalMet(days.get(dayKey(date)), type, target);

  let current = 0;
  let cursor = met(today) ? today : addDays(today, -1);
  while (met(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  // Walk the met days in order; a gap of more than one day resets the run.
  const metKeys = [...days.keys()]
    .filter((key) => isGoalMet(days.get(key), type, target))
    .sort();
  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const key of metKeys) {
    const [y, m, d] = key.split("-").map(Number);
    const dayBefore = dayKey(addDays(new Date(y, m - 1, d), -1));
    run = previous === dayBefore ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }

  return { current, best: Math.max(best, current) };
}

// The last n days, oldest first, ending today.
export function lastDays(n: number, today: Date = new Date()): Date[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}

export function formatGoal(type: GoalType, target: number): string {
  if (type === "tests") return `${target} ${target === 1 ? "test" : "tests"}`;
  return `${target} min`;
}
