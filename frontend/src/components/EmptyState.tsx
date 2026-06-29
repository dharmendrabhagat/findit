/** Empty-state placeholder. */
import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";

interface Props {
  icon: string;
  title: string;
  subtitle?: string;
  testID?: string;
}

export const EmptyState: React.FC<Props> = ({ icon, title, subtitle, testID }) => {
  const { palette } = useTheme();
  return (
    <View testID={testID || "empty-state"} style={styles.wrap}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: palette.surfaceSecondary,
            borderColor: palette.border,
          },
        ]}
      >
        <Feather name={icon as never} size={28} color={palette.onSurfaceSecondary} />
      </View>
      <Text style={[styles.title, { color: palette.onSurface }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: palette.onSurfaceSecondary }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  title: { ...typography.heading, textAlign: "center" },
  subtitle: { ...typography.bodyRegular, textAlign: "center", maxWidth: 280 },
});
