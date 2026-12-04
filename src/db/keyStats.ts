import type { SQLiteDatabase } from "expo-sqlite";

import type { KeyTallies } from "@/types/test";

// How many recent tests Insights looks at, so old habits fade out.
export const INSIGHT_WINDOW = 25;

type KeyRow = {
  ch: string;
  attempts: number;
  misses: number;
  total_ms: number;
  timed: number;
};

function rowsToTallies(rows: KeyRow[]): KeyTallies {
  const tallies: KeyTallies = {};
  for (const row of rows) {
    tallies[row.ch] = {
      attempts: row.attempts,
      misses: row.misses,
      totalMs: row.total_ms,
      timed: row.timed,
    };
  }
  return tallies;
}

export function insertKeyStats(
  db: SQLiteDatabase,
  resultId: number,
  tallies: KeyTallies,
): Promise<void> {
  const entries = Object.entries(tallies);
  if (entries.length === 0) return Promise.resolve();

  // One statement for every key, reused for each row.
  return db
    .prepareAsync(
      `INSERT INTO key_stats (result_id, ch, attempts, misses, total_ms, timed)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .then((statement) =>
      entries
        .reduce<Promise<unknown>>(
          (chain, [ch, t]) =>
            chain.then(() =>
              statement.executeAsync([
                resultId,
                ch,
                t.attempts,
                t.misses,
                Math.round(t.totalMs),
                t.timed,
              ]),
            ),
          Promise.resolve(),
        )
        .finally(() => statement.finalizeAsync()),
    )
    .then(() => undefined);
}

// Per-key totals over the most recent tests.
export function getRecentKeyTallies(
  db: SQLiteDatabase,
  window = INSIGHT_WINDOW,
): Promise<KeyTallies> {
  return db
    .getAllAsync<KeyRow>(
      `SELECT ch,
        SUM(attempts) AS attempts,
        SUM(misses) AS misses,
        SUM(total_ms) AS total_ms,
        SUM(timed) AS timed
      FROM key_stats
      WHERE result_id IN (
        SELECT id FROM test_results ORDER BY created_at DESC, id DESC LIMIT ?
      )
      GROUP BY ch`,
      [window],
    )
    .then(rowsToTallies);
}

export function getKeyTalliesForResult(
  db: SQLiteDatabase,
  resultId: number,
): Promise<KeyTallies> {
  return db
    .getAllAsync<KeyRow>(
      "SELECT ch, attempts, misses, total_ms, timed FROM key_stats WHERE result_id = ?",
      [resultId],
    )
    .then(rowsToTallies);
}
