/** Home — the central hub. */
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { AuroraBackground } from "@/src/components/AuroraBackground";
import { CollectionTile } from "@/src/components/CollectionTile";
import { FileCard } from "@/src/components/FileCard";
import { SearchBar } from "@/src/components/SearchBar";
import { SectionHeader } from "@/src/components/SectionHeader";
import { COLLECTIONS } from "@/src/constants/collections";
import { useStore, useTheme } from "@/src/services/store";
import { brandAccents, radius, spacing, typography } from "@/src/theme";
import { sortByRecent } from "@/src/utils/file";

export default function Home() {
  const { palette } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { files, state, clearRecentSearches } = useStore();

  // Pulsing glow around the search bar
  const glow = useSharedValue(0.6);
  React.useEffect(() => {
    glow.value = withRepeat(
      withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [glow]);
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.25 + glow.value * 0.35,
    transform: [{ scale: 0.96 + glow.value * 0.06 }],
  }));

  const collectionsWithCount = useMemo(
    () =>
      COLLECTIONS.map((c) => ({
        ...c,
        count: files.filter((f) => f.collection === c.key).length,
      })),
    [files],
  );

  const pinned = useMemo(
    () =>
      state.pinnedIds
        .map((id) => files.find((f) => f.id === id))
        .filter(Boolean)
        .slice(0, 6) as typeof files,
    [state.pinnedIds, files],
  );

  const recentlyOpened = useMemo(() => {
    if (state.recentlyOpenedIds.length > 0) {
      return state.recentlyOpenedIds
        .map((id) => files.find((f) => f.id === id))
        .filter(Boolean)
        .slice(0, 6) as typeof files;
    }
    return [...files].sort(sortByRecent).slice(0, 6);
  }, [state.recentlyOpenedIds, files]);

  const goSearch = (initial = "") =>
    router.push({ pathname: "/search", params: { q: initial } });

  return (
    <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
      <AuroraBackground
        intensity="subtle"
        height={420}
        colors={[
          brandAccents.ember,
          brandAccents.violet,
          brandAccents.cyan,
          brandAccents.magenta,
        ]}
      />
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <Animated.View
          entering={FadeInDown.duration(450)}
          style={styles.headerRow}
        >
          <View>
            <Text style={[styles.greeting, { color: palette.onSurfaceSecondary }]}>
              FindIt
            </Text>
            <Text style={[styles.headline, { color: palette.onSurface }]}>
              Search your{"\n"}digital life.
            </Text>
          </View>
          <Pressable
            testID="settings-button"
            onPress={() => router.push("/settings")}
            hitSlop={12}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.border,
              },
            ]}
          >
            <Feather name="settings" size={20} color={palette.onSurface} />
          </Pressable>
        </Animated.View>

        {/* Pressable search bar — opens search screen */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(120)}
          style={styles.searchWrap}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              styles.searchGlow,
              { backgroundColor: palette.brandPrimary },
              glowStyle,
            ]}
          />
          <Pressable
            testID="home-search-trigger"
            onPress={() => goSearch("")}
          >
            <View pointerEvents="none">
              <SearchBar value="" onChangeText={() => {}} />
            </View>
          </Pressable>
        </Animated.View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
          showsVerticalScrollIndicator={false}
        >
          {/* Recent searches */}
          {state.recentSearches.length > 0 ? (
            <>
              <SectionHeader
                title="Recent Searches"
                action={{
                  label: "Clear",
                  onPress: clearRecentSearches,
                  testID: "clear-recent-searches",
                }}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {state.recentSearches.map((q) => (
                  <Pressable
                    key={q}
                    testID={`recent-search-${q}`}
                    onPress={() => goSearch(q)}
                    style={[
                      styles.recentChip,
                      {
                        backgroundColor: palette.surfaceSecondary,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Feather
                      name="clock"
                      size={12}
                      color={palette.onSurfaceSecondary}
                    />
                    <Text
                      style={[
                        styles.recentChipText,
                        { color: palette.onSurface },
                      ]}
                    >
                      {q}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          ) : null}

          {/* Smart collections */}
          <SectionHeader title="Smart Collections" />
          <FlatList
            data={collectionsWithCount}
            keyExtractor={(c) => c.key}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={{ gap: spacing.md }}
            contentContainerStyle={{
              paddingHorizontal: spacing.lg,
              gap: spacing.md,
            }}
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInUp.duration(360).delay(220 + index * 50)}
                style={{ flex: 1 }}
              >
                <CollectionTile
                  collectionKey={item.key}
                  label={item.label}
                  icon={item.icon}
                  accent={item.accent}
                  gradient={item.gradient}
                  count={item.count}
                />
              </Animated.View>
            )}
          />

          {/* Pinned */}
          {pinned.length > 0 ? (
            <>
              <SectionHeader title="Pinned" />
              <View style={styles.list}>
                {pinned.map((f) => (
                  <FileCard key={f.id} file={f} compact />
                ))}
              </View>
            </>
          ) : null}

          {/* Recently opened */}
          <SectionHeader title="Recently Opened" />
          <View style={styles.list}>
            {recentlyOpened.map((f) => (
              <FileCard key={f.id} file={f} compact />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  greeting: { ...typography.caption, letterSpacing: 1, textTransform: "uppercase" },
  headline: { ...typography.display, lineHeight: 36, marginTop: 4 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchWrap: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchGlow: {
    position: "absolute",
    top: 6,
    left: spacing.lg + 6,
    right: spacing.lg + 6,
    bottom: -2,
    borderRadius: 999,
  },
  chipRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
  },
  recentChip: {
    flexDirection: "row",
    alignItems: "center",
    height: 32,
    paddingHorizontal: spacing.md,
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  recentChipText: { ...typography.small },
  list: { paddingHorizontal: spacing.lg, gap: spacing.sm },
});
