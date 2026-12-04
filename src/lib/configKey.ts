import type { TestConfig } from "@/types/test";

// Groups results that are fair to compare, e.g. for personal bests.
// Random words don't use quote length, so it's left out of their key.
export function getConfigKey(config: TestConfig): string {
  if (config.textStyle === "custom") return `custom-${config.textId}`;

  const length =
    config.mode === "timed" ? `timed-${config.time}` : `words-${config.wordCount}`;
  if (config.textStyle === "random") return `${length}-random`;
  // Drill words change with your weak keys, so every drill shares one key.
  if (config.textStyle === "drill") return `${length}-drill`;
  return `${length}-${config.textStyle}-${config.quoteLength}`;
}
