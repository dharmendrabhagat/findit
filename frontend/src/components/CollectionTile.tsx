/** Smart collection tile — 2-column grid card with gradient accent. */
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";
import { CollectionKey } from "../types";

interface Props {
  collectionKey: CollectionKey;
  label: string;
  icon: string;
  accent: string;
  count: number;
  gradient?: [string, string];
}

export const CollectionTile: React.FC<Props> = ({
  collectionKey,
  label,
  icon,
  accent,
  count,
  gradient,
}) => {
  const { palette } = useTheme();
  const router = useRouter();

  const [c1, c2] = gradient || [accent, accent];

  return (
    <Pressable
      testID={`collection-tile-${collectionKey}`}
      onPress={() =>
        router.push({ pathname: "/collection/[name]", params: { name: collectionKey } })
      }
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: palette.surfaceSecondary,
          borderColor: palette.divider,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      {/* Subtle gradient wash inside the tile */}
      <LinearGradient
        colors={[c1 + "26", c2 + "10", "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.iconWrap}>
        <LinearGradient
          colors={[c1, c2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBox}
        >
          <Feather name={icon as never} size={18} color="#fff" />
        </LinearGradient>
      </View>

      <View style={styles.body}>
        <Text style={[styles.label, { color: palette.onSurface }]} numberOfLines={1}>
          {label}
        </Text>
        <Text style={[styles.count, { color: palette.onSurfaceSecondary }]}>
          {count} {count === 1 ? "item" : "items"}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 96,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "space-between",
    gap: spacing.md,
    overflow: "hidden",
  },
  iconWrap: {},
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { gap: 2 },
  label: { ...typography.body },
  count: { ...typography.small },
});
