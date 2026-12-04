import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";

import { useTheme, type Theme } from "@/hooks/useTheme";
import type { Achievement } from "@/lib/achievements";
import { withAlpha } from "@/theme/colors";

export function AchievementBadge({ achievement }: { achievement: Achievement }) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const { unlocked, progress } = achievement;
  const percent = Math.round(progress * 100);

  return (
    <View
      style={[styles.badge, !unlocked && styles.locked]}
      accessible
      accessibilityLabel={`${achievement.title}: ${achievement.description}. ${
        unlocked ? "Unlocked" : `Locked, ${percent}% there`
      }`}
    >
      <View style={[styles.icon, unlocked && styles.iconUnlocked]}>
        <SymbolView
          name={unlocked ? achievement.icon : { ios: "lock.fill", android: "lock" }}
          size={20}
          tintColor={unlocked ? theme.colors.accent : theme.colors.muted}
        />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {achievement.title}
      </Text>
      <Text style={styles.description} numberOfLines={2}>
        {achievement.description}
      </Text>
      {!unlocked && progress > 0 && (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      )}
    </View>
  );
}

function makeStyles({ colors, radius, spacing, textStyles, fonts }: Theme) {
  return StyleSheet.create({
    badge: {
      flex: 1,
      minHeight: 128,
      padding: spacing.md,
      gap: spacing.xs,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    locked: { backgroundColor: colors.bg },
    icon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.border,
      marginBottom: spacing.xs,
    },
    iconUnlocked: { backgroundColor: withAlpha(colors.accent, 0.15) },
    title: { ...textStyles.body, fontFamily: fonts.uiBold, color: colors.text },
    description: { ...textStyles.caption, color: colors.muted },
    track: {
      height: 4,
      borderRadius: radius.pill,
      backgroundColor: colors.border,
      overflow: "hidden",
      marginTop: "auto",
    },
    fill: { height: "100%", backgroundColor: colors.accent },
  });
}
