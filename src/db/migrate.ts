import type { SQLiteDatabase } from "expo-sqlite";

const DATABASE_VERSION = 3;

// Runs once per launch from SQLiteProvider's onInit. user_version tracks which
// migrations have already been applied, so reloading doesn't re-run them.
export function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  return db
    .getFirstAsync<{ user_version: number }>("PRAGMA user_version")
    .then((row) => {
      const currentVersion = row?.user_version ?? 0;
      if (currentVersion >= DATABASE_VERSION) return;

      // Each step upgrades one version, so an old install runs every step it missed.
      let steps = Promise.resolve();
      if (currentVersion < 1) steps = steps.then(() => migrateToV1(db));
      if (currentVersion < 2) steps = steps.then(() => migrateToV2(db));
      if (currentVersion < 3) steps = steps.then(() => migrateToV3(db));
      return steps;
    });
}

// Version 0 -> 1: initial schema.
function migrateToV1(db: SQLiteDatabase): Promise<void> {
  return db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE test_results (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          wpm INTEGER NOT NULL,
          raw_wpm INTEGER NOT NULL,
          accuracy INTEGER NOT NULL,
          errors INTEGER NOT NULL,
          characters INTEGER NOT NULL,
          elapsed_ms INTEGER NOT NULL,
          mode TEXT NOT NULL,
          time INTEGER,
          word_count INTEGER,
          quote_length TEXT,
          text_style TEXT NOT NULL,
          text_id INTEGER,
          config_key TEXT NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX idx_results_config ON test_results(config_key);
        CREATE TABLE custom_texts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('quote', 'code')),
          best_wpm INTEGER,
          created_at INTEGER NOT NULL
        );
        PRAGMA user_version = 1;
      `);
}

// Version 1 -> 2: average gyroscope motion during a test (rad/s).
// NULL for older results and devices without a gyroscope.
function migrateToV2(db: SQLiteDatabase): Promise<void> {
  return db.execAsync(`
    ALTER TABLE test_results ADD COLUMN avg_motion REAL;
    PRAGMA user_version = 2;
  `);
}

// Version 2 -> 3: weak-key stats, ghost races and drills.
// key_stats holds one row per key per test, so deleting a test can delete its
// keys too, and Insights can look at just the most recent tests.
// ghost_runs holds the best run for each config, replayed as the ghost.
function migrateToV3(db: SQLiteDatabase): Promise<void> {
  return db.execAsync(`
    ALTER TABLE test_results ADD COLUMN drill_keys TEXT;
    ALTER TABLE test_results ADD COLUMN ghost_wpm INTEGER;
    CREATE TABLE key_stats (
      result_id INTEGER NOT NULL,
      ch TEXT NOT NULL,
      attempts INTEGER NOT NULL,
      misses INTEGER NOT NULL,
      total_ms INTEGER NOT NULL,
      timed INTEGER NOT NULL,
      PRIMARY KEY (result_id, ch)
    );
    CREATE TABLE ghost_runs (
      config_key TEXT PRIMARY KEY,
      result_id INTEGER NOT NULL,
      wpm INTEGER NOT NULL,
      target_text TEXT NOT NULL,
      timeline TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    PRAGMA user_version = 3;
  `);
}
