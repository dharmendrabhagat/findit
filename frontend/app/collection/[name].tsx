/** Smart collection detail screen. */
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EmptyState } from "@/src/components/EmptyState";
import { FileCard } from "@/src/components/FileCard";
import { COLLECTIONS } from "@/src/constants/collections";
import { useStore, useTheme } from "@/src/services/store";
import { radius, spacing, typography } from "@/src/theme";
import { CollectionKey } from "@/src/types";
import { sortByRecent } from "@/src/utils/file";

export default function CollectionScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const { name } = useLocalSearchParams<{ name: string }>();
  const { files, state } = useStore();

  const key = name as CollectionKey;
  const meta = COLLECTIONS.find((c) => c.key === key);

  const list = useMemo(() => {
    if (key === "favorites") {
      return state.favoriteIds
        .map((id) => files.find((f) => f.id === id))
        .filter(Boolean) as typeof files;
    }
    return files.filter((f) => f.collection === key).sort(sortByRecent);
  }, [files, key, state.favoriteIds]);

  const title = meta?.label || "Favorites";
  const accent = meta?.accent || palette.brandPrimary;
  const icon = meta?.icon || "star";

  return (
    <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Pressable
            testID="collection-back"
            onPress={() => router.back()}
            hitSlop={12}
          >
            <Feather name="chevron-left" size={26} color={palette.onSurface} />
          </Pressable>
        </View>

        <View style={styles.titleRow}>
          <View style={[styles.iconBox, { backgroundColor: accent + "22" }]}>
            <Feather name={icon as never} size={24} color={accent} />
          </View>
          <View>
            <Text style={[styles.title, { color: palette.onSurface }]}>{title}</Text>
            <Text style={[styles.count, { color: palette.onSurfaceSecondary }]}>
              {list.length} {list.length === 1 ? "item" : "items"}
            </Text>
          </View>
        </View>

        {list.length === 0 ? (
          <EmptyState
            icon="folder"
            title="Nothing here yet"
            subtitle="As you save files or star favorites, they'll appear here."
          />
        ) : (
          <FlatList
            testID="collection-list"
            data={list}
            keyExtractor={(f) => f.id}
            contentContainerStyle={{
              padding: spacing.lg,
              gap: spacing.sm,
              paddingBottom: spacing.xxxl,
            }}
            renderItem={({ item }) => <FileCard file={item} />}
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...typography.title },
  count: { ...typography.bodyRegular, marginTop: 2 },
});
