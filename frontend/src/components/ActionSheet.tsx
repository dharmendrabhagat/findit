/** Bottom action sheet modal — used for file context actions. */
import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";

export interface ActionItem {
  key: string;
  label: string;
  icon: string;
  destructive?: boolean;
  onPress: () => void;
  testID?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  items: ActionItem[];
}

export const ActionSheet: React.FC<Props> = ({
  visible,
  onClose,
  title,
  subtitle,
  items,
}) => {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {visible ? (
        <View style={styles.root}>
          <Animated.View
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(160)}
            style={styles.backdrop}
          >
            <Pressable
              testID="action-sheet-backdrop"
              onPress={onClose}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>

          <Animated.View
            entering={SlideInDown.springify().damping(18).stiffness(180)}
            exiting={SlideOutDown.duration(220)}
            style={[
              styles.sheet,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.divider,
                paddingBottom: insets.bottom + spacing.md,
              },
            ]}
          >
            <View
              style={[styles.handle, { backgroundColor: palette.borderStrong }]}
            />
            {title ? (
              <View style={styles.headerWrap}>
                <Text
                  style={[styles.title, { color: palette.onSurface }]}
                  numberOfLines={1}
                >
                  {title}
                </Text>
                {subtitle ? (
                  <Text
                    style={[styles.subtitle, { color: palette.onSurfaceSecondary }]}
                    numberOfLines={1}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>
            ) : null}
            <View
              style={[styles.divider, { backgroundColor: palette.divider }]}
            />
            {items.map((item, i) => (
              <Pressable
                key={item.key}
                testID={item.testID || `action-sheet-${item.key}`}
                onPress={() => {
                  onClose();
                  // small delay so the sheet exits cleanly before action
                  setTimeout(() => item.onPress(), 120);
                }}
                android_ripple={{ color: palette.surfaceTertiary }}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: pressed
                      ? palette.surfaceTertiary
                      : "transparent",
                    borderColor: palette.divider,
                    borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: item.destructive
                        ? palette.error + "22"
                        : palette.surfaceTertiary,
                    },
                  ]}
                >
                  <Feather
                    name={item.icon as never}
                    size={16}
                    color={item.destructive ? palette.error : palette.onSurface}
                  />
                </View>
                <Text
                  style={[
                    styles.label,
                    {
                      color: item.destructive ? palette.error : palette.onSurface,
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
            <Pressable
              testID="action-sheet-cancel"
              onPress={onClose}
              style={[
                styles.cancel,
                {
                  backgroundColor: palette.surfaceTertiary,
                  borderColor: palette.divider,
                },
              ]}
            >
              <Text style={[styles.cancelLabel, { color: palette.onSurface }]}>
                Cancel
              </Text>
            </Pressable>
          </Animated.View>
        </View>
      ) : null}
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  handle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    marginBottom: spacing.sm,
    opacity: 0.6,
  },
  headerWrap: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  title: { ...typography.body, fontWeight: "700" },
  subtitle: { ...typography.small, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginBottom: spacing.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    gap: spacing.md,
    minHeight: 52,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { ...typography.body },
  cancel: {
    marginTop: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  cancelLabel: { ...typography.body, fontWeight: "600" },
});
