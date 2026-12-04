import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/Card";
import { useTheme, type Theme } from "@/hooks/useTheme";
import { withAlpha } from "@/theme/colors";
import { MIN_TOUCH } from "@/theme/tokens";

type Props = {
  best: number | null; // null when this config has no results yet
  configLabel: string; // e.g. "60s · random"
  total: number; // tests taken across every config
  // Shown when there's a saved best run for this config to race.
  onRaceGhost?: () => void;
};

export function PersonalBestCard({
  best,
  configLabel,
  total,
  onRaceGhost,
}: Props) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const totalText = `${total} ${total === 1 ? "test" : "tests"} taken`;

  return (
    <Card>
      <View
        accessible
        accessibilityLabel={
          best === null
            ? `Personal best for ${configLabel}: no result yet. ${totalText}`
            : `Personal best for ${configLabel}: ${best} words per minute. ${totalText}`
        }
      >
        <Text style={styles.label} numberOfLines={1}>
          Personal best · {configLabel}
        </Text>
        {best === null ? (
          <Text style={styles.empty}>No result for this setup yet</Text>
        ) : (
          <Text style={styles.value}>
            {best}
            <Text style={styles.unit}> WPM</Text>
          </Text>
        )}
        <Text style={styles.total}>{totalText}</Text>
      </View>
      {onRaceGhost && (
        <Pressable
          onPress={onRaceGhost}
          accessibilityRole="button"
          accessibilityLabel="Race your ghost"
          accessibilityHint="Replays your best run on the same text"
          style={({ pressed }) => [styles.race, pressed && styles.pressed]}
        >
          <SymbolView
            name={{ ios: "figure.run", android: "directions_run" }}
            size={18}
            tintColor={theme.colors.accent}
          />
          <Text style={styles.raceText}>Race your ghost</Text>
        </Pressable>
      )}
    </Card>
  );
}

function makeStyles({ colors, fonts, radius, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    label: { ...textStyles.caption, color: colors.muted },
    value: {
      ...textStyles.stat,
      color: colors.accent,
      marginVertical: spacing.xs,
    },
    unit: { ...textStyles.body, color: colors.muted },
    empty: {
      ...textStyles.headline,
      color: colors.text,
      marginVertical: spacing.xs,
    },
    total: { ...textStyles.caption, color: colors.muted },
    race: {
      minHeight: MIN_TOUCH,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: withAlpha(colors.accent, 0.12),
    },
    pressed: { opacity: 0.7 },
    raceText: { ...textStyles.body, fontFamily: fonts.uiBold, color: colors.accent },
  });
}
