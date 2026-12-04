import type { GhostPoint } from "@/types/test";

// How many characters the ghost had typed `elapsedMs` into its run. The
// timeline is sorted by time, so a binary search finds the last point at or
// before that moment.
export function ghostPositionAt(timeline: GhostPoint[], elapsedMs: number): number {
  if (timeline.length === 0 || elapsedMs < timeline[0][0]) return 0;

  let low = 0;
  let high = timeline.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (timeline[mid][0] <= elapsedMs) low = mid;
    else high = mid - 1;
  }
  return timeline[low][1];
}

// Adds a point only when the typed length changed, so the stored run stays small.
export function addGhostPoint(
  timeline: GhostPoint[],
  elapsedMs: number,
  length: number,
): void {
  const last = timeline[timeline.length - 1];
  if (last && last[1] === length) return;
  timeline.push([Math.max(0, Math.round(elapsedMs)), length]);
}

// Reads a stored timeline, dropping anything malformed instead of crashing.
export function parseTimeline(json: string): GhostPoint[] {
  try {
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (p): p is GhostPoint =>
        Array.isArray(p) &&
        p.length === 2 &&
        typeof p[0] === "number" &&
        typeof p[1] === "number",
    );
  } catch {
    return [];
  }
}

// e.g. "3 ahead", "5 behind", "Neck and neck"
export function describeLead(typed: number, ghost: number): string {
  const diff = typed - ghost;
  if (diff === 0) return "Neck and neck";
  const chars = Math.abs(diff) === 1 ? "char" : "chars";
  return diff > 0 ? `${diff} ${chars} ahead` : `${-diff} ${chars} behind`;
}
