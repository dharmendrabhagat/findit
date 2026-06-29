/** Tag pill. */
import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";

interface Props {
  label: string;
  onPress?: () => void;
  onRemove?: () => void;
  testID?: string;
  selected?: boolean;
}

export const TagPill: React.FC<Props> = ({ label, onPress, testID, selected }) => {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID || `tag-${label}`}
      onPress={onPress}
      style={[
        styles.pill,
        {
          backgroundColor: selected ? palette.brandPrimary : palette.brandTertiary,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: selected ? palette.onBrandPrimary : palette.onBrandTertiary,
          },
        ]}
      >
        #{label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.md,
    height: 28,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { ...typography.small, fontWeight: "600" },
});
