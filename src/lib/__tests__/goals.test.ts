import { describe, expect, it } from "@jest/globals";

import {
  computeStreak,
  dayKey,
  goalValue,
  groupByDay,
  type Activity,
} from "@/lib/goals";

// Noon local time, so time zones can't push a test onto another day.
function at(year: number, month: number, day: number, id = day): Activity {
  return {
    id,
    createdAt: new Date(year, month - 1, day, 12).getTime(),
    elapsedMs: 60000,
  };
}

describe("dayKey", () => {
  it("formats a local date", () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("goalValue", () => {
  it("counts tests or whole minutes", () => {
    const total = { tests: 3, ms: 150000 };
    expect(goalValue(total, "tests")).toBe(3);
    expect(goalValue(total, "minutes")).toBe(2);
    expect(goalValue(undefined, "tests")).toBe(0);
  });
});

describe("computeStreak", () => {
  const today = new Date(2026, 11, 4, 18);

  it("counts consecutive days ending today", () => {
    const days = groupByDay([at(2026, 12, 2), at(2026, 12, 3), at(2026, 12, 4)]);
    expect(computeStreak(days, "tests", 1, today)).toEqual({ current: 3, best: 3 });
  });

  it("keeps the streak alive when today isn't done yet", () => {
    const days = groupByDay([at(2026, 12, 2), at(2026, 12, 3)]);
    expect(computeStreak(days, "tests", 1, today).current).toBe(2);
  });

  it("resets after a missed day but remembers the best run", () => {
    const days = groupByDay([
      at(2026, 11, 20),
      at(2026, 11, 21),
      at(2026, 11, 22),
      at(2026, 12, 4),
    ]);
    expect(computeStreak(days, "tests", 1, today)).toEqual({ current: 1, best: 3 });
  });

  it("only counts days that met the target", () => {
    const days = groupByDay([at(2026, 12, 3, 1), at(2026, 12, 4, 2), at(2026, 12, 4, 3)]);
    expect(computeStreak(days, "tests", 2, today)).toEqual({ current: 1, best: 1 });
  });

  it("handles a streak across a month boundary", () => {
    const days = groupByDay([at(2026, 11, 30), at(2026, 12, 1)]);
    expect(computeStreak(days, "tests", 1, new Date(2026, 11, 1, 9)).best).toBe(2);
  });
});
