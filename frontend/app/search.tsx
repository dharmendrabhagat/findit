/** Search results — live, fuzzy, OCR-aware. */
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInUp, Layout } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState } from "@/src/components/EmptyState";
import { FileCard } from "@/src/components/FileCard";
import { FilterChipRow } from "@/src/components/FilterChipRow";
import { SearchBar } from "@/src/components/SearchBar";
import { search } from "@/src/services/search";
import { useStore, useTheme } from "@/src/services/store";
import { spacing, typography } from "@/src/theme";
import { FilterKey } from "@/src/types";

export default function SearchScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; filter?: FilterKey }>();
  const { files, state, pushRecentSearch } = useStore();

  const [query, setQuery] = useState((params.q as string) || "");
  const [filter, setFilter] = useState<FilterKey>(
    (params.filter as FilterKey) || "all",
  );

  // record into recent searches when user pauses typing
  useEffect(() => {
    if (!query.trim()) return;
    const t = setTimeout(() => pushRecentSearch(query), 900);
    return () => clearTimeout(t);
  }, [query, pushRecentSearch]);

  const results = useMemo(
    () => search(files, query, filter, state.favoriteIds),
    [files, query, filter, state.favoriteIds],
  );

  const suggestionQueries = useMemo(
    () =>
      ["resume", "bike insurance", "goa trip", "amazon order", "college notes"],
    [],
  );

  return (
    <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Sticky header */}
        <View style={styles.header}>
          <Pressable
            testID="search-back"
            onPress={() => router.back()}
            hitSlop={12}
            style={styles.backBtn}
          >
            <Feather name="chevron-left" size={26} color={palette.onSurface} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              autoFocus
              onSubmit={() => {
                pushRecentSearch(query);
                Keyboard.dismiss();
              }}
            />
          </View>
        </View>

        <FilterChipRow active={filter} onChange={setFilter} />

        {!query.trim() ? (
          <View style={styles.empty}>
            <Text
              style={[styles.suggTitle, { color: palette.onSurfaceSecondary }]}
            >
              Try searching for
            </Text>
            <View style={styles.sugg}>
              {suggestionQueries.map((s) => (
                <Pressable
                  key={s}
                  testID={`suggestion-${s}`}
                  onPress={() => setQuery(s)}
                  style={[
                    styles.suggChip,
                    {
                      backgroundColor: palette.surfaceSecondary,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Feather
                    name="search"
                    size={12}
                    color={palette.onSurfaceSecondary}
                  />
                  <Text
                    style={[styles.suggText, { color: palette.onSurface }]}
                  >
                    {s}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : results.length === 0 ? (
          <EmptyState
            icon="search"
            title="No matches"
            subtitle={`No files found for "${query}". Try a different keyword or check your filters.`}
            testID="search-empty-state"
          />
        ) : (
          <FlatList
            testID="search-results-list"
            data={results}
            keyExtractor={(h) => h.file.id}
            contentContainerStyle={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.sm,
              paddingBottom: spacing.xxl,
              gap: spacing.sm,
            }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInUp.duration(280).delay(Math.min(index, 8) * 35)}
                layout={Layout.springify().damping(14).stiffness(160)}
              >
                <FileCard file={item.file} snippet={item.snippet} query={query} />
              </Animated.View>
            )}
            ListHeaderComponent={
              <Text
                testID="search-result-count"
                style={[styles.count, { color: palette.onSurfaceSecondary }]}
              >
                {results.length} result{results.length === 1 ? "" : "s"}
              </Text>
            }
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  backBtn: { padding: spacing.xs },
  empty: { padding: spacing.lg, gap: spacing.md },
  suggTitle: { ...typography.small, textTransform: "uppercase", letterSpacing: 1 },
  sugg: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  suggChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    height: 36,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  suggText: { ...typography.caption },
  count: {
    ...typography.small,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
});
