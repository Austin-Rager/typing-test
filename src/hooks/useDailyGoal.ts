import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";

import type { StreakDay } from "@/components/StreakWeek";
import { useSettings } from "@/context/SettingsContext";
import { getActivity } from "@/db/testResults";
import {
  computeStreak,
  dayKey,
  goalValue,
  groupByDay,
  isGoalMet,
  lastDays,
  type Activity,
  type GoalType,
  type StreakInfo,
} from "@/lib/goals";

const weekdayInitial = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });

export type DailyGoal = {
  type: GoalType;
  target: number;
  todayKey: string; // e.g. "2026-12-04"
  today: number; // progress today, in the goal's unit
  met: boolean;
  streak: StreakInfo;
  week: StreakDay[]; // last 7 days, oldest first
  activity: Activity[]; // every test, oldest first
};

// Today's goal progress and streaks. Reloads whenever the screen comes into
// focus, so finishing a test updates it.
export function useDailyGoal(): DailyGoal | null {
  const db = useSQLiteContext();
  const { settings } = useSettings();
  const { goalType, goalTarget } = settings;
  const [activity, setActivity] = useState<Activity[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getActivity(db)
        .then((rows) => {
          if (active) setActivity(rows);
        })
        .catch((e) => console.warn("Couldn't load goal progress", e));
      return () => {
        active = false;
      };
    }, [db]),
  );

  if (activity === null) return null;

  // Worked out on every render so changing the goal in Settings applies at once.
  const now = new Date();
  const days = groupByDay(activity);
  const todayKey = dayKey(now);
  const todayTotal = days.get(todayKey);

  return {
    type: goalType,
    target: goalTarget,
    todayKey,
    today: goalValue(todayTotal, goalType),
    met: isGoalMet(todayTotal, goalType, goalTarget),
    streak: computeStreak(days, goalType, goalTarget, now),
    week: lastDays(7, now).map((date) => {
      const key = dayKey(date);
      return {
        key,
        label: weekdayInitial.format(date),
        met: isGoalMet(days.get(key), goalType, goalTarget),
        isToday: key === todayKey,
      };
    }),
    activity,
  };
}
