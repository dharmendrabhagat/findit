/** Frosted, pill-shaped global search bar. */
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";

interface Props {
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
  onFocusChange?: (focused: boolean) => void;
  rightAction?: { icon: string; onPress: () => void; testID?: string };
}

export const SearchBar: React.FC<Props> = ({
  value,
  onChangeText,
  placeholder = "Search anything you've saved...",
  autoFocus,
  onSubmit,
  onFocusChange,
  rightAction,
}) => {
  const { palette, mode } = useTheme();

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor:
            Platform.OS === "android" ? palette.surfaceSecondary : "transparent",
          borderColor: palette.border,
        },
      ]}
    >
      <BlurView
        intensity={Platform.OS === "ios" ? 60 : 0}
        tint={mode === "dark" ? "dark" : "light"}
        style={StyleSheet.absoluteFill}
      />
      <Feather name="search" size={18} color={palette.onSurfaceSecondary} />
      <TextInput
        testID="global-search-input"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.onSurfaceSecondary}
        style={[styles.input, { color: palette.onSurface }]}
        autoCorrect={false}
        autoCapitalize="none"
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        selectionColor={palette.brandPrimary}
      />
      {value.length > 0 ? (
        <Pressable
          testID="search-clear-button"
          onPress={() => onChangeText("")}
          hitSlop={12}
          style={[
            styles.clearBtn,
            { backgroundColor: palette.surfaceTertiary },
          ]}
        >
          <Feather name="x" size={14} color={palette.onSurfaceSecondary} />
        </Pressable>
      ) : rightAction ? (
        <Pressable
          testID={rightAction.testID || "search-right-action"}
          onPress={rightAction.onPress}
          hitSlop={12}
          style={[
            styles.clearBtn,
            { backgroundColor: palette.surfaceTertiary },
          ]}
        >
          <Feather
            name={rightAction.icon as never}
            size={14}
            color={palette.onSurfaceSecondary}
          />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    height: 52,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    gap: spacing.md,
  },
  input: {
    flex: 1,
    ...typography.body,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
});
