import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme, type Theme } from "@/hooks/useTheme";
import { withAlpha } from "@/theme/colors";

type Props = {
  label: string;
  // 0..1 heat (how weak the key is); null when there isn't enough data.
  intensity?: number | null;
  // Outlines the key, e.g. to mark one of your weakest keys.
  emphasized?: boolean;
  size?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
};

// One keyboard key. Used in the heatmap, weak-key rows and results.
export function KeyCap({
  label,
  intensity = null,
  emphasized = false,
  size = "sm",
  style,
}: Props) {
  const theme = useTheme();
  const styles = makeStyles(theme);

  // Hotter keys get a stronger red tint; untested keys stay plain.
  const background =
    intensity === null
      ? theme.colors.bg
      : withAlpha(theme.colors.danger, 0.1 + 0.55 * intensity);

  return (
    <View
      style={[
        styles.key,
        size === "md" && styles.keyMd,
        { backgroundColor: background },
        emphasized && styles.emphasized,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          size === "md" && styles.labelMd,
          intensity === null && styles.labelMuted,
        ]}
        allowFontScaling={false}
      >
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

function makeStyles({ colors, fonts, radius }: Theme) {
  return StyleSheet.create({
    key: {
      minHeight: 34,
      borderRadius: radius.sm - 4,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    keyMd: { width: 44, height: 44, borderRadius: radius.sm },
    emphasized: { borderColor: colors.danger, borderWidth: 2 },
    label: { fontFamily: fonts.monoBold, fontSize: 14, color: colors.text },
    labelMd: { fontSize: 18 },
    labelMuted: { color: colors.muted },
  });
}
