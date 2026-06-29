/** Horizontal filter chip row. */
import * as Haptics from "expo-haptics";
import React, { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { FILTERS } from "../constants/collections";
import { useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";
import { FilterKey } from "../types";

interface Props {
  active: FilterKey;
  onChange: (k: FilterKey) => void;
}

const ChipItem: React.FC<{
  label: string;
  selected: boolean;
  onPress: () => void;
  testID: string;
}> = ({ label, selected, onPress, testID }) => {
  const { palette } = useTheme();
  const scale = useSharedValue(selected ? 1.05 : 1);

  useEffect(() => {
    scale.value = withSpring(selected ? 1.06 : 1, { damping: 10, stiffness: 220 });
  }, [selected, scale]);

  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={aStyle}>
      <Pressable
        testID={testID}
        onPress={() => {
          scale.value = withTiming(0.92, { duration: 60 }, () => {
            scale.value = withSpring(selected ? 1 : 1.06, {
              damping: 10,
              stiffness: 220,
            });
          });
          onPress();
        }}
        style={[
          styles.chip,
          {
            backgroundColor: selected
              ? palette.surfaceInverse
              : palette.surfaceTertiary,
            borderColor: selected ? palette.surfaceInverse : palette.border,
          },
        ]}
      >
        <Text
          style={[
            styles.label,
            {
              color: selected
                ? palette.onSurfaceInverse
                : palette.onSurfaceSecondary,
              fontWeight: selected ? "600" : "500",
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

export const FilterChipRow: React.FC<Props> = ({ active, onChange }) => {
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {FILTERS.map((f) => (
          <ChipItem
            key={f.key}
            testID={`filter-chip-${f.key}`}
            label={f.label}
            selected={f.key === active}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onChange(f.key);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { height: 56, justifyContent: "center" },
  row: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
  },
  chip: {
    height: 36,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  label: {
    ...typography.caption,
  },
});
