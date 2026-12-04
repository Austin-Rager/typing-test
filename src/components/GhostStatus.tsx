import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";

import { useTheme, type Theme } from "@/hooks/useTheme";
import { describeLead } from "@/lib/ghost";
import { withAlpha } from "@/theme/colors";

type Props = {
  typed: number; // characters you've typed
  ghost: number; // characters the ghost had typed at this point
  ghostWpm: number;
  started: boolean;
};

// The race banner on the Test screen: who's ahead, and by how much.
export function GhostStatus({ typed, ghost, ghostWpm, started }: Props) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const diff = typed - ghost;

  const tone =
    !started || diff === 0
      ? theme.colors.muted
      : diff > 0
        ? theme.colors.success
        : theme.colors.danger;
  const message = started
    ? describeLead(typed, ghost)
    : `Racing your best: ${ghostWpm} WPM`;

  return (
    <View
      style={[styles.pill, { borderColor: tone, backgroundColor: withAlpha(tone, 0.12) }]}
      accessibilityLabel={`Ghost race. ${message}`}
    >
      <SymbolView
        name={{ ios: "figure.run", android: "directions_run" }}
        size={16}
        tintColor={tone}
      />
      <Text style={[styles.text, { color: tone }]}>{message}</Text>
    </View>
  );
}

function makeStyles({ fonts, radius, spacing, textStyles }: Theme) {
  return StyleSheet.create({
    pill: {
      alignSelf: "center",
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.pill,
      borderWidth: 1,
    },
    text: { ...textStyles.caption, fontFamily: fonts.uiBold },
  });
}
