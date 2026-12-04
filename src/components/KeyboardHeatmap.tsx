import { StyleSheet, Text, View } from "react-native";

import { KeyCap } from "@/components/KeyCap";
import { useTheme, type Theme } from "@/hooks/useTheme";
import { heatIntensities, type HeatMetric, type KeyInsight } from "@/lib/keyStats";
import { withAlpha } from "@/theme/colors";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
// Each row is indented by this many key widths, like a real keyboard.
const ROW_INDENT = [0, 0.5, 1.5];

type Props = {
  insights: KeyInsight[];
  metric: HeatMetric;
  weakKeys: string[]; // outlined, so the weakest keys stand out
};

export function KeyboardHeatmap({ insights, metric, weakKeys }: Props) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const heat = heatIntensities(insights, metric);

  const summary =
    weakKeys.length > 0
      ? `Keyboard heatmap by ${metric}. Weakest keys: ${weakKeys.join(", ").toUpperCase()}`
      : `Keyboard heatmap by ${metric}. Not enough data yet.`;

  return (
    <View style={styles.container} accessible accessibilityLabel={summary}>
      {ROWS.map((row, r) => (
        <View key={row} style={styles.row}>
          {ROW_INDENT[r] > 0 && <View style={{ flex: ROW_INDENT[r] }} />}
          {row.split("").map((key) => (
            <KeyCap
              key={key}
              label={key}
              intensity={heat[key] ?? null}
              emphasized={weakKeys.includes(key)}
              style={styles.key}
            />
          ))}
          {ROW_INDENT[r] > 0 && <View style={{ flex: ROW_INDENT[r] }} />}
        </View>
      ))}

      <View style={styles.legend}>
        <Text style={styles.legendText}>
          {metric === "accuracy" ? "Fewer misses" : "Faster"}
        </Text>
        <View style={styles.legendScale}>
          {[0, 0.25, 0.5, 0.75, 1].map((step) => (
            <View
              key={step}
              style={[
                styles.legendStep,
                {
                  backgroundColor: withAlpha(
                    theme.colors.danger,
                    0.1 + 0.55 * step,
                  ),
                },
              ]}
            />
          ))}
        </View>
        <Text style={styles.legendText}>
          {metric === "accuracy" ? "More misses" : "Slower"}
        </Text>
      </View>
    </View>
  );
}

function makeStyles({ colors, radius, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    container: { gap: spacing.xs },
    row: { flexDirection: "row", gap: spacing.xs },
    key: { flex: 1 },
    legend: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    legendScale: { flexDirection: "row", gap: 2 },
    legendStep: {
      width: 18,
      height: 10,
      borderRadius: radius.sm - 8,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    legendText: { ...textStyles.caption, color: colors.muted },
  });
}
