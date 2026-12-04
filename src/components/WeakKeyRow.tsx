import { StyleSheet, Text, View } from "react-native";

import { KeyCap } from "@/components/KeyCap";
import { useTheme, type Theme } from "@/hooks/useTheme";
import type { KeyInsight } from "@/lib/keyStats";

type Props = {
  insight: KeyInsight;
  rank: number; // 1 = weakest
  // The weakest key's score, so each bar is sized relative to it.
  maxScore: number;
};

// e.g. "space" for " ", otherwise the key itself.
function keyName(key: string) {
  return key === " " ? "space" : key.toUpperCase();
}

export function WeakKeyRow({ insight, rank, maxScore }: Props) {
  const styles = makeStyles(useTheme());
  const missPercent = Math.round(insight.errorRate * 100);
  const avg = insight.avgMs === null ? null : Math.round(insight.avgMs);
  const barWidth = maxScore > 0 ? Math.max(insight.score / maxScore, 0.05) : 0;

  const detail = [
    `${missPercent}% missed`,
    avg !== null && `${avg} ms avg`,
    `${insight.attempts} typed`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`Number ${rank} weakest key, ${keyName(insight.key)}: ${detail}`}
    >
      <KeyCap label={insight.key} size="md" intensity={barWidth} />
      <View style={styles.body}>
        <Text style={styles.detail}>{detail}</Text>
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${barWidth * 100}%` }]} />
        </View>
      </View>
    </View>
  );
}

function makeStyles({ colors, radius, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
    body: { flex: 1, gap: spacing.xs },
    detail: { ...textStyles.body, color: colors.text },
    track: {
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.border,
      overflow: "hidden",
    },
    bar: { height: "100%", backgroundColor: colors.danger },
  });
}
