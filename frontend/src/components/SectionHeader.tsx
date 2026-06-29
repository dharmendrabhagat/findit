/** Section header with optional right action. */
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "../services/store";
import { spacing, typography } from "../theme";

interface Props {
  title: string;
  action?: { label: string; onPress: () => void; testID?: string };
}

export const SectionHeader: React.FC<Props> = ({ title, action }) => {
  const { palette } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: palette.onSurface }]}>{title}</Text>
      {action ? (
        <Pressable
          testID={action.testID}
          onPress={action.onPress}
          hitSlop={10}
        >
          <Text style={[styles.action, { color: palette.brandPrimary }]}>
            {action.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  title: { ...typography.heading },
  action: { ...typography.caption, fontWeight: "600" },
});
