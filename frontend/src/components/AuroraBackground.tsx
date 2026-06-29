/**
 * Aurora background — animated, blurred color blobs that slowly drift
 * behind hero surfaces. Lightweight, GPU-driven via Reanimated.
 */
import React, { useEffect } from "react";
import { Platform, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "../services/store";
import { brandAccents } from "../theme";

interface BlobConfig {
  color: string;
  size: number;
  // start position as a fraction of the container (0..1)
  x: number;
  y: number;
  // drift amount in px
  driftX: number;
  driftY: number;
  duration: number;
  opacity: number;
}

interface Props {
  intensity?: "subtle" | "vivid";
  height?: number | "100%";
  // Custom blob colors — defaults to brand + accents
  colors?: string[];
  style?: ViewStyle;
}

export const AuroraBackground: React.FC<Props> = ({
  intensity = "subtle",
  height = 360,
  colors,
  style,
}) => {
  const { palette, mode } = useTheme();
  const palette4 = colors || [
    palette.brandPrimary,
    brandAccents.violet,
    brandAccents.cyan,
    brandAccents.gold,
  ];

  const baseOpacity =
    intensity === "vivid"
      ? mode === "dark"
        ? 0.55
        : 0.35
      : mode === "dark"
      ? 0.32
      : 0.22;

  const blobs: BlobConfig[] = [
    {
      color: palette4[0],
      size: 360,
      x: 0.15,
      y: 0.1,
      driftX: 30,
      driftY: 20,
      duration: 9000,
      opacity: baseOpacity,
    },
    {
      color: palette4[1],
      size: 320,
      x: 0.7,
      y: 0.05,
      driftX: -40,
      driftY: 30,
      duration: 11000,
      opacity: baseOpacity * 0.85,
    },
    {
      color: palette4[2],
      size: 280,
      x: 0.55,
      y: 0.45,
      driftX: 25,
      driftY: -25,
      duration: 13000,
      opacity: baseOpacity * 0.75,
    },
    {
      color: palette4[3],
      size: 240,
      x: 0.1,
      y: 0.55,
      driftX: -20,
      driftY: 30,
      duration: 15000,
      opacity: baseOpacity * 0.7,
    },
  ];

  return (
    <View
      pointerEvents="none"
      style={[styles.container, { height: height as never }, style]}
    >
      {blobs.map((b, i) => (
        <Blob key={i} {...b} />
      ))}
      {/* Soft black scrim at the bottom so content stays legible */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor:
              mode === "dark"
                ? "rgba(10,10,10,0.35)"
                : "rgba(255,255,255,0.25)",
          },
        ]}
      />
    </View>
  );
};

const Blob: React.FC<BlobConfig> = ({
  color,
  size,
  x,
  y,
  driftX,
  driftY,
  duration,
  opacity,
}) => {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withRepeat(
      withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [t, duration]);

  const aStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: t.value * driftX },
      { translateY: t.value * driftY },
      { scale: 1 + t.value * 0.08 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.blob,
        aStyle,
        {
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          backgroundColor: color,
          opacity,
          // Heavy blur via a large border radius + low opacity gives a
          // soft glow without needing expo-blur (which doesn't gracefully
          // tint individual colors on Android).
          ...Platform.select({
            ios: { shadowColor: color, shadowOpacity: 0.6, shadowRadius: 60 },
            android: { elevation: 0 },
            default: {},
          }),
        },
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    overflow: "hidden",
  },
  blob: {
    position: "absolute",
    borderRadius: 9999,
  },
});
