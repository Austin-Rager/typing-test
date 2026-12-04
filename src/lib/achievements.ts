import type { SymbolViewProps } from "expo-symbols";

// Totals the achievements are judged on, from the database and streaks.
export type AchievementStats = {
  total: number; // tests taken
  bestWpm: number;
  perfectRuns: number; // 100% accuracy with at least 100 characters
  ghostWins: number;
  drills: number;
  bestStreak: number;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: SymbolViewProps["name"];
  unlocked: boolean;
  progress: number; // 0..1, for locked badges
};

type Definition = Omit<Achievement, "unlocked" | "progress"> & {
  // The stat the badge counts, and the value needed to unlock it.
  value: (s: AchievementStats) => number;
  goal: number;
};

const DEFINITIONS: Definition[] = [
  {
    id: "first-test",
    title: "First steps",
    description: "Finish your first test",
    icon: { ios: "flag.checkered", android: "flag" },
    value: (s) => s.total,
    goal: 1,
  },
  {
    id: "wpm-50",
    title: "Fifty club",
    description: "Reach 50 WPM",
    icon: { ios: "hare", android: "speed" },
    value: (s) => s.bestWpm,
    goal: 50,
  },
  {
    id: "wpm-80",
    title: "Speed demon",
    description: "Reach 80 WPM",
    icon: { ios: "bolt.fill", android: "bolt" },
    value: (s) => s.bestWpm,
    goal: 80,
  },
  {
    id: "flawless",
    title: "Flawless",
    description: "100% accuracy over 100+ characters",
    icon: { ios: "checkmark.seal.fill", android: "verified" },
    value: (s) => s.perfectRuns,
    goal: 1,
  },
  {
    id: "streak-3",
    title: "On a roll",
    description: "Meet your daily goal 3 days in a row",
    icon: { ios: "flame", android: "local_fire_department" },
    value: (s) => s.bestStreak,
    goal: 3,
  },
  {
    id: "streak-7",
    title: "Week warrior",
    description: "Meet your daily goal 7 days in a row",
    icon: { ios: "flame.fill", android: "whatshot" },
    value: (s) => s.bestStreak,
    goal: 7,
  },
  {
    id: "ghostbuster",
    title: "Ghostbuster",
    description: "Beat your ghost in a race",
    icon: { ios: "figure.run", android: "directions_run" },
    value: (s) => s.ghostWins,
    goal: 1,
  },
  {
    id: "drills-5",
    title: "Weak no more",
    description: "Finish 5 weak-key drills",
    icon: { ios: "target", android: "target" },
    value: (s) => s.drills,
    goal: 5,
  },
  {
    id: "tests-100",
    title: "Dedicated",
    description: "Finish 100 tests",
    icon: { ios: "trophy.fill", android: "emoji_events" },
    value: (s) => s.total,
    goal: 100,
  },
];

export function getAchievements(stats: AchievementStats): Achievement[] {
  return DEFINITIONS.map(({ value, goal, ...badge }) => {
    const current = value(stats);
    return {
      ...badge,
      unlocked: current >= goal,
      progress: Math.min(current / goal, 1),
    };
  });
}
