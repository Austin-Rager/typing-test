import { Fragment, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
} from "react-native";

import { useTheme, type Theme } from "@/hooks/useTheme";
import { withAlpha } from "@/theme/colors";

type Props = {
  target: string;
  typed: string;
  fontSize: number;
  onPress: () => void;
  // Where the ghost is in a race; leave out for a normal test.
  ghostIndex?: number;
};

type Kind = "correct" | "incorrect" | "current" | "rest";

type Segment = { start: number; end: number; kind: Kind; ghost: boolean };

function kindAt(target: string, typed: string, i: number): Kind {
  if (i < typed.length) return typed[i] === target[i] ? "correct" : "incorrect";
  return i === typed.length ? "current" : "rest";
}

// Splits the text into runs that share a look, so a whole run renders as one
// <Text> instead of one node per character. The ghost's character gets a run
// of its own so it can be highlighted.
export function splitSegments(
  target: string,
  typed: string,
  ghostIndex?: number,
): Segment[] {
  const segments: Segment[] = [];
  for (let i = 0; i < target.length; i++) {
    const kind = kindAt(target, typed, i);
    // Your own cursor wins if you and the ghost are on the same character.
    const ghost = i === ghostIndex && kind !== "current";
    const last = segments[segments.length - 1];
    if (last && last.kind === kind && last.ghost === ghost && kind !== "current") {
      last.end = i + 1;
    } else {
      segments.push({ start: i, end: i + 1, kind, ghost });
    }
  }
  return segments;
}

// Shows a "↵" before each newline so it's clear Return needs to be pressed.
function withReturnMarks(
  text: string,
  markStyle?: StyleProp<TextStyle>,
): ReactNode {
  if (!text.includes("\n")) return text;
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <Text style={markStyle}>↵</Text>}
      {i > 0 && "\n"}
      {line}
    </Fragment>
  ));
}

export function TypingDisplay({
  target,
  typed,
  fontSize,
  onPress,
  ghostIndex,
}: Props) {
  const styles = makeStyles(useTheme(), fontSize);
  const segments = splitSegments(target, typed, ghostIndex);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Text to type: ${target}`}
      accessibilityHint="Shows the keyboard"
    >
      <Text style={styles.text}>
        {segments.map((segment) => (
          <Text
            key={segment.start}
            style={[styles[segment.kind], segment.ghost && styles.ghost]}
          >
            {withReturnMarks(
              target.slice(segment.start, segment.end),
              segment.kind === "incorrect" ? undefined : styles.returnMark,
            )}
          </Text>
        ))}
      </Text>
    </Pressable>
  );
}

function makeStyles({ colors, fonts }: Theme, fontSize: number) {
  return StyleSheet.create({
    text: {
      fontFamily: fonts.mono,
      fontSize,
      lineHeight: fontSize * 1.6,
    },
    correct: { color: colors.text },
    // The background keeps a mistyped space visible.
    incorrect: {
      color: colors.danger,
      backgroundColor: withAlpha(colors.danger, 0.15),
    },
    current: {
      color: colors.text,
      backgroundColor: withAlpha(colors.accent, 0.25),
      textDecorationLine: "underline",
      textDecorationColor: colors.accent,
    },
    rest: { color: colors.muted },
    // A grey block, so it reads as "someone else's cursor" next to yours.
    ghost: {
      color: colors.text,
      backgroundColor: withAlpha(colors.muted, 0.35),
    },
    returnMark: { opacity: 0.4 },
  });
}
