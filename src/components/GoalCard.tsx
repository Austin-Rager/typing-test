import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { ProgressRing } from "@/components/ProgressRing";
import { StreakWeek } from "@/components/StreakWeek";
import type { DailyGoal } from "@/hooks/useDailyGoal";
import { useTheme, type Theme } from "@/hooks/useTheme";
import { formatGoal } from "@/lib/goals";
import { MIN_TOUCH } from "@/theme/tokens";

type Props = {
  goal: DailyGoal;
  onEditGoal?: () => void;
};

export function GoalCard({ goal, onEditGoal }: Props) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const unit = goal.type === "tests" ? "tests" : "min";
  const { current } = goal.streak;

  const remaining = goal.target - goal.today;
  const status = goal.met
    ? "Goal done for today"
    : `${remaining} ${remaining === 1 && unit === "tests" ? "test" : unit} to go`;

  return (
    <Card>
      <View style={styles.top}>
        <View
          accessible
          accessibilityLabel={`Daily goal: ${goal.today} of ${formatGoal(goal.type, goal.target)}. ${status}`}
        >
          <ProgressRing
            progress={goal.today / goal.target}
            color={goal.met ? theme.colors.success : undefined}
          >
            {goal.met ? (
              <SymbolView
                name={{ ios: "checkmark", android: "check" }}
                size={28}
                tintColor={theme.colors.success}
              />
            ) : (
              <>
                <Text style={styles.ringValue}>{goal.today}</Text>
                <Text style={styles.ringUnit}>
                  of {goal.target} {unit}
                </Text>
              </>
            )}
          </ProgressRing>
        </View>

        <View style={styles.info}>
          <Text style={styles.label}>Daily goal</Text>
          <Text style={styles.status}>{status}</Text>
          <View
            style={styles.streak}
            accessible
            accessibilityLabel={`${current} day streak. Best ${goal.streak.best} days`}
          >
            <SymbolView
              name={{ ios: "flame.fill", android: "local_fire_department" }}
              size={18}
              tintColor={current > 0 ? theme.colors.accent : theme.colors.muted}
            />
            <Text style={styles.streakText}>
              {current} day streak
              <Text style={styles.best}> · best {goal.streak.best}</Text>
            </Text>
          </View>
        </View>
      </View>

      <StreakWeek days={goal.week} />

      {onEditGoal && (
        <Pressable
          onPress={onEditGoal}
          accessibilityRole="link"
          accessibilityLabel="Change daily goal"
          style={styles.link}
        >
          <Text style={styles.linkText}>
            Goal: {formatGoal(goal.type, goal.target)} a day · Change
          </Text>
        </Pressable>
      )}
    </Card>
  );
}

function makeStyles({ colors, fonts, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    top: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
    ringValue: { fontFamily: fonts.monoBold, fontSize: 24, color: colors.text },
    ringUnit: { ...textStyles.caption, fontSize: 11, lineHeight: 14, color: colors.muted },
    info: { flex: 1, gap: spacing.xs },
    label: { ...textStyles.caption, color: colors.muted },
    status: { ...textStyles.headline, color: colors.text },
    streak: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
    streakText: { ...textStyles.body, fontFamily: fonts.uiMedium, color: colors.text },
    best: { fontFamily: fonts.ui, color: colors.muted },
    link: { minHeight: MIN_TOUCH, justifyContent: "center", marginVertical: -spacing.sm },
    linkText: {
      ...textStyles.caption,
      color: colors.accent,
      textDecorationLine: "underline",
    },
  });
}
