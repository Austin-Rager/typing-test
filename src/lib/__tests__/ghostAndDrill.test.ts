import { describe, expect, it } from "@jest/globals";

import { countKeyHits, findDrillWords, generateDrillText } from "@/lib/drill";
import { addGhostPoint, describeLead, ghostPositionAt, parseTimeline } from "@/lib/ghost";
import { computeStats } from "@/lib/stats";
import { sanitizeDrillKeys } from "@/lib/testParams";
import type { GhostPoint } from "@/types/test";

describe("ghost timeline", () => {
  const timeline: GhostPoint[] = [
    [0, 1],
    [300, 2],
    [700, 3],
  ];

  it("finds where the ghost was at a moment", () => {
    expect(ghostPositionAt(timeline, -5)).toBe(0);
    expect(ghostPositionAt(timeline, 0)).toBe(1);
    expect(ghostPositionAt(timeline, 500)).toBe(2);
    expect(ghostPositionAt(timeline, 10000)).toBe(3);
    expect(ghostPositionAt([], 500)).toBe(0);
  });

  it("only stores a point when the length changes", () => {
    const points: GhostPoint[] = [];
    addGhostPoint(points, 0, 1);
    addGhostPoint(points, 100, 1);
    addGhostPoint(points, 200, 2);
    expect(points).toEqual([
      [0, 1],
      [200, 2],
    ]);
  });

  it("drops malformed stored data", () => {
    expect(parseTimeline("not json")).toEqual([]);
    expect(parseTimeline('[[0,1],"x",[5]]')).toEqual([[0, 1]]);
  });

  it("describes the lead", () => {
    expect(describeLead(10, 7)).toBe("3 chars ahead");
    expect(describeLead(6, 7)).toBe("1 char behind");
    expect(describeLead(7, 7)).toBe("Neck and neck");
  });
});

describe("drills", () => {
  it("counts key hits in a word", () => {
    expect(countKeyHits("puzzle", "zp")).toBe(3);
  });

  it("finds words for rare letters", () => {
    expect(findDrillWords("q").length).toBeGreaterThan(5);
  });

  it("makes a text of the right length that practises the keys", () => {
    const words = generateDrillText("qz", 30).split(" ");
    expect(words).toHaveLength(30);
    const practising = words.filter((w) => /[qz]/.test(w));
    expect(practising.length).toBeGreaterThan(10);
  });

  it("cleans drill keys from a URL param", () => {
    expect(sanitizeDrillKeys("Q,z q!")).toBe("qz");
    expect(sanitizeDrillKeys(undefined)).toBe("");
  });
});

describe("computeStats", () => {
  it("counts correct characters toward WPM", () => {
    // 10 correct characters in 6 seconds = 2 words in 0.1 min = 20 WPM.
    const stats = computeStats("hello world", "hellx world", 6000);
    expect(stats.errors).toBe(1);
    expect(stats.wpm).toBe(20);
    expect(stats.accuracy).toBe(91);
  });
});
