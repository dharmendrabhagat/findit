/** Frosted, pill-shaped global search bar — true glass aesthetic. */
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

  // Glass surface tinted to current theme — works across iOS/Android/Web.
  const tintedBg =
    mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(10,10,10,0.04)";
  const borderTint =
    mode === "dark" ? "rgba(255,255,255,0.12)" : "rgba(10,10,10,0.08)";
  const iconColor = palette.onSurfaceSecondary;

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: tintedBg,
          borderColor: borderTint,
        },
      ]}
    >
      {Platform.OS === "ios" ? (
        <BlurView
          intensity={50}
          tint={mode === "dark" ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View
        style={[
          styles.iconBubble,
          {
            backgroundColor:
              mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(10,10,10,0.05)",
            borderColor: borderTint,
          },
        ]}
      >
        <Feather name="search" size={16} color={iconColor} />
      </View>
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
            {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255,255,255,0.12)"
                  : "rgba(10,10,10,0.08)",
            },
          ]}
        >
          <Feather name="x" size={14} color={iconColor} />
        </Pressable>
      ) : rightAction ? (
        <Pressable
          testID={rightAction.testID || "search-right-action"}
          onPress={rightAction.onPress}
          hitSlop={12}
          style={[
            styles.clearBtn,
            {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255,255,255,0.12)"
                  : "rgba(10,10,10,0.08)",
            },
          ]}
        >
          <Feather name={rightAction.icon as never} size={14} color={iconColor} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
    height: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    overflow: "hidden",
    gap: spacing.md,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    ...typography.body,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
