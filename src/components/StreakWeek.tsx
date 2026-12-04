import { StyleSheet, Text, View } from "react-native";

import { useTheme, type Theme } from "@/hooks/useTheme";
import { withAlpha } from "@/theme/colors";

export type StreakDay = {
  key: string; // "2026-12-04"
  label: string; // "F"
  met: boolean;
  isToday: boolean;
};

// A row of the last 7 days: filled when the daily goal was met.
export function StreakWeek({ days }: { days: StreakDay[] }) {
  const styles = makeStyles(useTheme());
  const metCount = days.filter((d) => d.met).length;

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Goal met on ${metCount} of the last ${days.length} days`}
    >
      {days.map((day) => (
        <View key={day.key} style={styles.day}>
          <View
            style={[
              styles.dot,
              day.met && styles.dotMet,
              day.isToday && !day.met && styles.dotToday,
            ]}
          />
          <Text style={[styles.label, day.isToday && styles.labelToday]}>
            {day.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

function makeStyles({ colors, fonts, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    row: { flexDirection: "row", justifyContent: "space-between" },
    day: { alignItems: "center", gap: spacing.xs, flex: 1 },
    dot: {
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: colors.border,
    },
    dotMet: { backgroundColor: colors.accent },
    dotToday: {
      backgroundColor: withAlpha(colors.accent, 0.2),
      borderWidth: 2,
      borderColor: colors.accent,
    },
    label: { ...textStyles.caption, fontSize: 11, color: colors.muted },
    labelToday: { fontFamily: fonts.uiBold, color: colors.text },
  });
}
