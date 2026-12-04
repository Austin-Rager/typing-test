import { StyleSheet, View } from "react-native";

import { useTheme, type Theme } from "@/hooks/useTheme";

type Props = {
  progress: number; // 0..1
  // Optional second position (0..1), e.g. where the ghost is in a race.
  marker?: number;
};

function clamp(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

export function ProgressBar({ progress, marker }: Props) {
  const styles = makeStyles(useTheme());
  const clamped = clamp(progress);

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
      </View>
      {marker !== undefined && (
        <View style={[styles.marker, { left: `${clamp(marker) * 100}%` }]} />
      )}
    </View>
  );
}

const MARKER_SIZE = 12;

function makeStyles({ colors, radius }: Theme) {
  return StyleSheet.create({
    // Tall enough for the marker, which sits over the 6px track.
    wrap: { height: MARKER_SIZE, justifyContent: "center" },
    track: {
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.border,
      overflow: "hidden",
    },
    fill: {
      height: "100%",
      borderRadius: radius.pill,
      backgroundColor: colors.accent,
    },
    marker: {
      position: "absolute",
      width: MARKER_SIZE,
      height: MARKER_SIZE,
      marginLeft: -MARKER_SIZE / 2,
      borderRadius: MARKER_SIZE / 2,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.muted,
    },
  });
}
