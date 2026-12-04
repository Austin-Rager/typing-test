import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { AchievementBadge } from "@/components/AchievementBadge";
import { AppButton } from "@/components/AppButton";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { KeyboardHeatmap } from "@/components/KeyboardHeatmap";
import { Screen } from "@/components/Screen";
import { SectionLabel } from "@/components/SectionLabel";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatBox } from "@/components/StatBox";
import { WeakKeyRow } from "@/components/WeakKeyRow";
import { INSIGHT_WINDOW, getRecentKeyTallies } from "@/db/keyStats";
import { getAchievementCounts } from "@/db/testResults";
import { useDailyGoal } from "@/hooks/useDailyGoal";
import { useTheme, type Theme } from "@/hooks/useTheme";
import { getAchievements } from "@/lib/achievements";
import {
  drillKeysFrom,
  pickWeakKeys,
  summarizeKeys,
  type HeatMetric,
  type KeyInsight,
} from "@/lib/keyStats";
import { toTestParams } from "@/lib/testParams";
import type { TestConfig } from "@/types/test";

const METRIC_OPTIONS: { value: HeatMetric; label: string }[] = [
  { value: "accuracy", label: "Accuracy" },
  { value: "speed", label: "Speed" },
];

const DRILL_WORDS = 30;

type Counts = Awaited<ReturnType<typeof getAchievementCounts>>;

export default function Insights() {
  const router = useRouter();
  const db = useSQLiteContext();
  const theme = useTheme();
  const styles = makeStyles(theme);
  const goal = useDailyGoal();

  const [metric, setMetric] = useState<HeatMetric>("accuracy");
  const [keys, setKeys] = useState<KeyInsight[] | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([getRecentKeyTallies(db), getAchievementCounts(db)])
        .then(([tallies, achievementCounts]) => {
          if (!active) return;
          setKeys(summarizeKeys(tallies));
          setCounts(achievementCounts);
        })
        .catch((e) => console.warn("Couldn't load insights", e));
      return () => {
        active = false;
      };
    }, [db]),
  );

  if (keys === null || counts === null || goal === null) {
    return (
      <Screen edges={["top", "left", "right"]}>
        <ActivityIndicator
          style={styles.fill}
          color={theme.colors.accent}
          accessibilityLabel="Loading insights"
        />
      </Screen>
    );
  }

  const weak = pickWeakKeys(keys);
  const drillKeys = drillKeysFrom(weak);
  const maxScore = weak[0]?.score ?? 0;
  const achievements = getAchievements({
    ...counts,
    bestStreak: goal.streak.best,
  });
  const unlocked = achievements.filter((a) => a.unlocked).length;

  const handlePractice = () => {
    const config: TestConfig = {
      mode: "words",
      time: 60,
      wordCount: DRILL_WORDS,
      quoteLength: "medium",
      textStyle: "drill",
      drillKeys,
    };
    router.push({ pathname: "/test", params: toTestParams(config) });
  };

  // Pairs of badges for a two-column grid.
  const badgeRows = [];
  for (let i = 0; i < achievements.length; i += 2) {
    badgeRows.push(achievements.slice(i, i + 2));
  }

  return (
    <Screen scroll edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Insights
        </Text>
        <Text style={styles.subtitle}>
          Find your weak keys, then practise them.
        </Text>
      </View>

      <View style={styles.statRow}>
        <StatBox
          label="Streak"
          value={`${goal.streak.current}d`}
          tone="accent"
          size="sm"
        />
        <StatBox label="Best streak" value={`${goal.streak.best}d`} size="sm" />
        <StatBox label="Tests" value={`${counts.total}`} size="sm" />
      </View>

      {keys.length === 0 ? (
        <Card>
          <EmptyState
            icon={{ ios: "keyboard", android: "keyboard" }}
            title="No key data yet"
            message="Finish a test and your weak keys will show up here."
            action={{ title: "Take a test", onPress: () => router.navigate("/") }}
          />
        </Card>
      ) : (
        <>
          <View style={styles.group}>
            <SectionLabel>Keyboard heatmap</SectionLabel>
            <Card>
              <SegmentedControl
                options={METRIC_OPTIONS}
                value={metric}
                onChange={setMetric}
              />
              <KeyboardHeatmap
                insights={keys}
                metric={metric}
                weakKeys={weak.map((k) => k.key)}
              />
              <Text style={styles.caption}>
                {metric === "accuracy"
                  ? "Redder keys are the ones you miss most."
                  : "Redder keys take you longest to reach."}{" "}
                Based on your last {INSIGHT_WINDOW} tests.
              </Text>
            </Card>
          </View>

          <View style={styles.group}>
            <SectionLabel>Weakest keys</SectionLabel>
            <Card>
              {weak.length === 0 ? (
                <Text style={styles.caption}>
                  No weak keys yet. Keep typing so each key gets at least 5
                  tries.
                </Text>
              ) : (
                weak.map((insight, i) => (
                  <WeakKeyRow
                    key={insight.key}
                    insight={insight}
                    rank={i + 1}
                    maxScore={maxScore}
                  />
                ))
              )}
              {drillKeys !== "" && (
                <AppButton
                  title={`Practise ${drillKeys.toUpperCase().split("").join(" ")}`}
                  onPress={handlePractice}
                />
              )}
            </Card>
          </View>
        </>
      )}

      <View style={styles.group}>
        <SectionLabel>{`Achievements · ${unlocked}/${achievements.length}`}</SectionLabel>
        {badgeRows.map((row) => (
          <View key={row[0].id} style={styles.badgeRow}>
            {row.map((achievement) => (
              <AchievementBadge key={achievement.id} achievement={achievement} />
            ))}
            {/* Keeps a lone last badge at half width. */}
            {row.length === 1 && <View style={styles.fill} />}
          </View>
        ))}
      </View>
    </Screen>
  );
}

function makeStyles({ colors, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    fill: { flex: 1 },
    header: { gap: spacing.xs, marginTop: spacing.sm },
    title: { ...textStyles.largeTitle, color: colors.text },
    subtitle: { ...textStyles.body, color: colors.muted },
    statRow: { flexDirection: "row", gap: spacing.md },
    group: { gap: spacing.sm },
    caption: { ...textStyles.caption, color: colors.muted },
    badgeRow: { flexDirection: "row", gap: spacing.md },
  });
}
