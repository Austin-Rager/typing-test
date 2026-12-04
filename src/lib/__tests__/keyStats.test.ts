import { describe, expect, it } from "@jest/globals";

import {
  drillKeysFrom,
  heatIntensities,
  mostMissed,
  pickWeakKeys,
  recordKeystroke,
  summarizeKeys,
} from "@/lib/keyStats";
import type { KeyTallies } from "@/types/test";

describe("recordKeystroke", () => {
  it("counts attempts and misses against the lowercase target key", () => {
    const tallies: KeyTallies = {};
    recordKeystroke(tallies, "A", true, null);
    recordKeystroke(tallies, "a", false, 200);
    expect(tallies.a).toEqual({ attempts: 2, misses: 1, totalMs: 200, timed: 1 });
  });

  it("ignores spaces, newlines and missing characters", () => {
    const tallies: KeyTallies = {};
    recordKeystroke(tallies, " ", true, 100);
    recordKeystroke(tallies, "\n", true, 100);
    recordKeystroke(tallies, undefined, true, 100);
    expect(tallies).toEqual({});
  });

  it("leaves long pauses out of the timing", () => {
    const tallies: KeyTallies = {};
    recordKeystroke(tallies, "e", true, 5000);
    expect(tallies.e).toEqual({ attempts: 1, misses: 0, totalMs: 0, timed: 0 });
  });
});

describe("summarizeKeys and pickWeakKeys", () => {
  const tallies: KeyTallies = {
    e: { attempts: 20, misses: 0, totalMs: 4000, timed: 20 }, // 200 ms, perfect
    q: { attempts: 10, misses: 5, totalMs: 4000, timed: 10 }, // 400 ms, 50% missed
    z: { attempts: 10, misses: 1, totalMs: 2000, timed: 10 }, // 200 ms, 10% missed
    x: { attempts: 2, misses: 2, totalMs: 400, timed: 2 }, // too few attempts
  };

  it("works out error rate and average time", () => {
    const q = summarizeKeys(tallies).find((k) => k.key === "q");
    expect(q?.errorRate).toBe(0.5);
    expect(q?.avgMs).toBe(400);
  });

  it("ranks the weakest keys first and skips keys with too few tries", () => {
    const weak = pickWeakKeys(summarizeKeys(tallies));
    expect(weak.map((k) => k.key)).toEqual(["q", "z"]);
  });

  it("only drills letters", () => {
    const comma = { key: ",", attempts: 9, misses: 9, errorRate: 1, avgMs: 300, score: 1 };
    const q = { key: "q", attempts: 9, misses: 3, errorRate: 0.3, avgMs: 300, score: 0.3 };
    expect(drillKeysFrom([comma, q])).toBe("q");
  });
});

describe("heatIntensities", () => {
  const insights = summarizeKeys({
    a: { attempts: 10, misses: 5, totalMs: 3000, timed: 10 },
    b: { attempts: 10, misses: 0, totalMs: 1000, timed: 10 },
  });

  it("scales accuracy against the worst key", () => {
    expect(heatIntensities(insights, "accuracy")).toEqual({ a: 1, b: 0 });
  });

  it("scales speed between the fastest and slowest key", () => {
    expect(heatIntensities(insights, "speed")).toEqual({ a: 1, b: 0 });
  });
});

describe("mostMissed", () => {
  it("lists keys by misses, worst first", () => {
    expect(
      mostMissed({
        a: { attempts: 5, misses: 1, totalMs: 0, timed: 0 },
        b: { attempts: 5, misses: 3, totalMs: 0, timed: 0 },
        c: { attempts: 5, misses: 0, totalMs: 0, timed: 0 },
      }),
    ).toEqual(["b", "a"]);
  });
});
