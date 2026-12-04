import { DRILL_WORDS } from "@/data/drillWords";
import { COMMON_WORDS, pickRandomWords } from "@/data/words";

// Most drill words practise the weak keys; the rest keep the rhythm natural.
const DRILL_SHARE = 0.8;

// Every word we can draw from, without duplicates.
const WORD_POOL = [...new Set([...COMMON_WORDS, ...DRILL_WORDS])];

// How many times a word uses any of the keys, e.g. ("puzzle", "zp") -> 3.
export function countKeyHits(word: string, keys: string): number {
  let hits = 0;
  for (const ch of word) {
    if (keys.includes(ch)) hits++;
  }
  return hits;
}

// Words that use at least one of the keys, with a weight for how many times.
export function findDrillWords(
  keys: string,
  pool: string[] = WORD_POOL,
): { word: string; weight: number }[] {
  return pool
    .map((word) => ({ word, weight: countKeyHits(word, keys) }))
    .filter((entry) => entry.weight > 0);
}

function pickWeighted(
  entries: { word: string; weight: number }[],
  random: () => number,
): string {
  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = random() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll < 0) return entry.word;
  }
  return entries[entries.length - 1].word;
}

// A practice text heavy in the given keys. Falls back to random words if no
// word uses them. `random` can be swapped out in tests.
export function generateDrillText(
  keys: string,
  count: number,
  random: () => number = Math.random,
): string {
  const candidates = findDrillWords(keys.toLowerCase());
  if (candidates.length === 0) return pickRandomWords(count).join(" ");

  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    let word = "";
    // A few tries to avoid the same word twice in a row.
    for (let attempt = 0; attempt < 5; attempt++) {
      word =
        random() < DRILL_SHARE
          ? pickWeighted(candidates, random)
          : COMMON_WORDS[Math.floor(random() * COMMON_WORDS.length)];
      if (word !== words[i - 1]) break;
    }
    words.push(word);
  }
  return words.join(" ");
}
