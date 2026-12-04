import type { SQLiteDatabase } from "expo-sqlite";

import { saveGhostIfBest } from "@/db/ghosts";
import { insertKeyStats } from "@/db/keyStats";
import { insertTestResult } from "@/db/testResults";
import { getConfigKey } from "@/lib/configKey";
import type { GhostPoint, KeyTallies, TestConfig, TestStats } from "@/types/test";

export type FinishedRun = {
  config: TestConfig;
  stats: TestStats;
  avgMotion: number | null;
  ghostWpm: number | null; // set when this run was a ghost race
  keyTallies: KeyTallies;
  timeline: GhostPoint[];
  targetText: string;
};

// Saves everything a finished test produces and resolves with the result id.
// Only the result row is required; if the key stats or ghost fail to save,
// that's logged and the result still counts.
export function saveRun(db: SQLiteDatabase, run: FinishedRun): Promise<number> {
  return insertTestResult(
    db,
    run.config,
    run.stats,
    run.avgMotion,
    run.ghostWpm,
  ).then((resultId) =>
    insertKeyStats(db, resultId, run.keyTallies)
      .catch((e) => console.warn("Couldn't save key stats", e))
      .then(() =>
        saveGhostIfBest(db, {
          configKey: getConfigKey(run.config),
          resultId,
          wpm: run.stats.wpm,
          targetText: run.targetText,
          timeline: run.timeline,
        }),
      )
      .catch((e) => console.warn("Couldn't save ghost", e))
      .then(() => resultId),
  );
}
