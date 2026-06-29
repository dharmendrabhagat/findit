/** File result card used in search results, collections, recents. */
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { highlightSegments } from "../services/search";
import { useStore, useTheme } from "../services/store";
import { radius, spacing, typography } from "../theme";
import { FileItem } from "../types";
import { accentForKind, formatRelative, iconForKind } from "../utils/file";

interface Props {
  file: FileItem;
  snippet?: string;
  query?: string;
  compact?: boolean;
}

export const FileCard: React.FC<Props> = ({
  file,
  snippet,
  query = "",
  compact = false,
}) => {
  const { palette } = useTheme();
  const router = useRouter();
  const { state, toggleFavorite, recordOpen } = useStore();
  const fav = state.favoriteIds.includes(file.id);
  const segs = highlightSegments(snippet || file.folder, query);

  const scale = useSharedValue(1);
  const starScale = useSharedValue(1);

  // bounce star when fav state flips
  useEffect(() => {
    starScale.value = withSequence(
      withSpring(1.4, { damping: 4, stiffness: 220 }),
      withSpring(1, { damping: 8, stiffness: 180 }),
    );
  }, [fav, starScale]);

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const starStyle = useAnimatedStyle(() => ({ transform: [{ scale: starScale.value }] }));

  const open = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    recordOpen(file.id);
    router.push({ pathname: "/file/[id]", params: { id: file.id } });
  };

  return (
    <Animated.View style={cardStyle}>
      <Pressable
        testID={`file-card-${file.id}`}
        onPress={open}
        onPressIn={() => {
          scale.value = withTiming(0.97, { duration: 90 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 12, stiffness: 200 });
        }}
        android_ripple={{ color: palette.surfaceTertiary }}
        style={[
          styles.row,
          {
            backgroundColor: palette.surfaceSecondary,
            borderColor: palette.divider,
          },
        ]}
      >
        <View
          style={[
            styles.iconBox,
            { backgroundColor: accentForKind(file.kind) + "22" },
          ]}
        >
          <Feather
            name={iconForKind(file.kind) as never}
            size={20}
            color={accentForKind(file.kind)}
          />
        </View>

        <View style={styles.body}>
          <Text
            style={[styles.name, { color: palette.onSurface }]}
            numberOfLines={1}
          >
            {file.name}
          </Text>
          {!compact && (
            <Text
              style={[styles.snippet, { color: palette.onSurfaceSecondary }]}
              numberOfLines={1}
            >
              {segs.map((s, i) => (
                <Text
                  key={i}
                  style={
                    s.highlight
                      ? {
                          color: palette.brandPrimary,
                          backgroundColor: palette.highlightBg,
                          fontWeight: "600",
                        }
                      : undefined
                  }
                >
                  {s.text}
                </Text>
              ))}
            </Text>
          )}
          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: palette.onSurfaceTertiary }]} numberOfLines={1}>
              {file.folder}
            </Text>
            <Text style={[styles.dot, { color: palette.onSurfaceTertiary }]}>·</Text>
            <Text style={[styles.meta, { color: palette.onSurfaceTertiary }]}>
              {formatRelative(file.modifiedAt)}
            </Text>
          </View>
        </View>

        <Pressable
          testID={`favorite-toggle-${file.id}`}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            toggleFavorite(file.id);
          }}
          hitSlop={12}
          style={styles.favBtn}
        >
          <Animated.View style={starStyle}>
            <Feather
              name="star"
              size={18}
              color={fav ? palette.brandPrimary : palette.onSurfaceTertiary}
            />
          </Animated.View>
        </Pressable>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, gap: 2 },
  name: { ...typography.body },
  snippet: { ...typography.small, marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", marginTop: 4, gap: 6 },
  meta: { ...typography.small },
  dot: { ...typography.small },
  favBtn: { padding: spacing.xs },
});
