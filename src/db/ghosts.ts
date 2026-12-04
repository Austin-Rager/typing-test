import type { SQLiteDatabase } from "expo-sqlite";

import { parseTimeline } from "@/lib/ghost";
import type { GhostPoint, GhostRun } from "@/types/test";

type GhostRow = {
  config_key: string;
  result_id: number;
  wpm: number;
  target_text: string;
  timeline: string;
  created_at: number;
};

export function getGhost(
  db: SQLiteDatabase,
  configKey: string,
): Promise<GhostRun | null> {
  return db
    .getFirstAsync<GhostRow>("SELECT * FROM ghost_runs WHERE config_key = ?", [
      configKey,
    ])
    .then((row) => {
      if (!row) return null;
      const timeline = parseTimeline(row.timeline);
      // A ghost with nothing to replay isn't worth racing.
      if (timeline.length < 2) return null;
      return {
        configKey: row.config_key,
        resultId: row.result_id,
        wpm: row.wpm,
        targetText: row.target_text,
        timeline,
        createdAt: row.created_at,
      };
    });
}

// Just the ghost's WPM, for buttons that only need to know one exists.
export function getGhostWpm(
  db: SQLiteDatabase,
  configKey: string,
): Promise<number | null> {
  return db
    .getFirstAsync<{ wpm: number }>(
      "SELECT wpm FROM ghost_runs WHERE config_key = ?",
      [configKey],
    )
    .then((row) => row?.wpm ?? null);
}

// Replaces the ghost for this config when the new run is faster (or there's
// no ghost yet). Resolves true if the run became the new ghost.
export function saveGhostIfBest(
  db: SQLiteDatabase,
  run: {
    configKey: string;
    resultId: number;
    wpm: number;
    targetText: string;
    timeline: GhostPoint[];
  },
): Promise<boolean> {
  if (run.timeline.length < 2) return Promise.resolve(false);

  return getGhostWpm(db, run.configKey).then((currentWpm) => {
    if (currentWpm !== null && run.wpm <= currentWpm) return false;
    return db
      .runAsync(
        `INSERT OR REPLACE INTO ghost_runs
          (config_key, result_id, wpm, target_text, timeline, created_at)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          run.configKey,
          run.resultId,
          run.wpm,
          run.targetText,
          JSON.stringify(run.timeline),
          Date.now(),
        ],
      )
      .then(() => true);
  });
}
