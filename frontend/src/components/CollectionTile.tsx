/** Smart collection tile — 2-column grid card. */
import { Feather } from "@expo/vector-icons";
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
}

export const CollectionTile: React.FC<Props> = ({
  collectionKey,
  label,
  icon,
  accent,
  count,
}) => {
  const { palette } = useTheme();
  const router = useRouter();

  return (
    <Pressable
      testID={`collection-tile-${collectionKey}`}
      onPress={() =>
        router.push({ pathname: "/collection/[name]", params: { name: collectionKey } })
      }
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: pressed
            ? palette.surfaceTertiary
            : palette.surfaceSecondary,
          borderColor: palette.divider,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: accent + "22" }]}>
        <Feather name={icon as never} size={18} color={accent} />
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
    minHeight: 92,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "space-between",
    gap: spacing.md,
  },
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
