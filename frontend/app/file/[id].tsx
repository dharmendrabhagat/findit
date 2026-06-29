/** File details modal — preview, metadata, actions, tags. */
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  SlideInDown,
  SlideOutDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionItem, ActionSheet } from "@/src/components/ActionSheet";
import { TagPill } from "@/src/components/TagPill";
import { formatBytes } from "@/src/services/search";
import { useStore, useTheme } from "@/src/services/store";
import { brandAccents, radius, spacing, typography } from "@/src/theme";
import {
  accentForKind,
  formatRelative,
  iconForKind,
  labelForKind,
} from "@/src/utils/file";

// Suggest the next tag to apply to a file based on common tag pool,
// preferring a tag that isn't already on the file.
const TAG_POOL = [
  "important",
  "work",
  "personal",
  "review",
  "archive",
  "todo",
  "shared",
];
const nextSuggestedTag = (existing: string[]): string => {
  const lower = existing.map((t) => t.toLowerCase());
  for (const t of TAG_POOL) {
    if (!lower.includes(t)) return t;
  }
  return `tag-${existing.length + 1}`;
};

export default function FileDetails() {
  const { palette } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    files,
    state,
    toggleFavorite,
    togglePin,
    deleteFile,
    restoreFile,
    addTagToFile,
    removeTagFromFile,
  } = useStore();

  const file = files.find((f) => f.id === id);
  const [toast, setToast] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const undoRef = useRef<(() => void) | null>(null);

  // Shimmer sweep across the preview — declared at the top so hooks
  // order is stable regardless of file existence.
  const shimmer = useSharedValue(0);
  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
  }, [shimmer]);
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -160 + shimmer.value * 520 }],
    opacity: 0.15 + shimmer.value * 0.25,
  }));

  const showToast = (msg: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {},
    );
    setToast(msg);
    setTimeout(() => setToast(null), 1600);
  };

  if (!file) {
    return (
      <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
        <SafeAreaView style={styles.center} edges={["top", "bottom"]}>
          <Feather name="alert-circle" size={32} color={palette.onSurfaceSecondary} />
          <Text style={[styles.errorTitle, { color: palette.onSurface }]}>
            File not found
          </Text>
          <Pressable
            testID="file-not-found-back"
            onPress={() => router.back()}
            style={[styles.cta, { backgroundColor: palette.brandPrimary }]}
          >
            <Text style={[styles.ctaText, { color: palette.onBrandPrimary }]}>
              Go back
            </Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  const fav = state.favoriteIds.includes(file.id);
  const pinned = state.pinnedIds.includes(file.id);
  const accent = accentForKind(file.kind);

  // Pick a complementary gradient based on kind
  const gradientFor = (): [string, string, string] => {
    switch (file.kind) {
      case "pdf":
        return [brandAccents.ember, brandAccents.rose, brandAccents.magenta];
      case "image":
        return [brandAccents.teal, brandAccents.cyan, brandAccents.violet];
      case "screenshot":
        return [brandAccents.gold, brandAccents.ember, brandAccents.magenta];
      case "document":
        return [brandAccents.indigo, brandAccents.violet, brandAccents.cyan];
      case "markdown":
        return [brandAccents.violet, brandAccents.magenta, brandAccents.rose];
      case "spreadsheet":
        return [brandAccents.teal, brandAccents.cyan, brandAccents.gold];
      case "presentation":
        return [brandAccents.ember, brandAccents.gold, brandAccents.amber];
      default:
        return [accent, accent, accent];
    }
  };
  const previewGradient = gradientFor();

  const copyPath = () => {
    // No clipboard API call (offline) — show path so user can read it.
    showToast(`Path: ${file.folder}/${file.name}`);
  };

  const handleDelete = () => {
    const fileId = file.id;
    const name = file.name;
    deleteFile(fileId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {},
    );
    setToast(`Deleted "${name}". Tap to undo.`);
    // Allow undo within 4 seconds
    const t = setTimeout(() => setToast(null), 4000);
    // store undo handler on the toast via setting it as a closure variable
    undoRef.current = () => {
      clearTimeout(t);
      restoreFile(fileId);
      setToast("Restored");
      setTimeout(() => setToast(null), 1400);
    };
  };

  const buildActions = (): ActionItem[] => {
    if (!file) return [];
    return [
      {
        key: "copy-path",
        icon: "link-2",
        label: "Copy path",
        onPress: copyPath,
        testID: "action-copy-path",
      },
      {
        key: "fav",
        icon: "star",
        label: fav ? "Remove from favorites" : "Add to favorites",
        onPress: () => {
          toggleFavorite(file.id);
          showToast(fav ? "Removed from favorites" : "Added to favorites");
        },
        testID: "action-favorite",
      },
      {
        key: "pin",
        icon: "bookmark",
        label: pinned ? "Unpin from Home" : "Pin to Home",
        onPress: () => {
          togglePin(file.id);
          showToast(pinned ? "Unpinned" : "Pinned to Home");
        },
        testID: "action-pin",
      },
      {
        key: "add-tag",
        icon: "tag",
        label: "Add a tag",
        onPress: () => {
          const next = nextSuggestedTag(file.tags);
          addTagToFile(file.id, next);
          showToast(`Tagged #${next}`);
        },
        testID: "action-add-tag",
      },
      {
        key: "share",
        icon: "share-2",
        label: "Share",
        onPress: () => showToast("Share sheet"),
        testID: "action-share",
      },
      {
        key: "rename",
        icon: "edit-2",
        label: "Rename",
        onPress: () => showToast("Rename coming soon"),
        testID: "action-rename",
      },
      {
        key: "delete",
        icon: "trash-2",
        label: "Delete file",
        destructive: true,
        onPress: () => {
          handleDelete();
          // After delete, close detail screen — file no longer exists.
          setTimeout(() => router.back(), 200);
        },
        testID: "action-delete",
      },
    ];
  };

  const text = file.ocrText || file.pdfText || "";

  return (
    <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <Pressable
            testID="file-close-button"
            onPress={() => router.back()}
            hitSlop={12}
            style={[
              styles.headerBtn,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.border,
              },
            ]}
          >
            <Feather name="x" size={20} color={palette.onSurface} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: palette.onSurfaceSecondary }]}>
            {labelForKind(file.kind)}
          </Text>
          <Pressable
            testID="file-more-button"
            onPress={() => setSheetOpen(true)}
            hitSlop={12}
            style={[
              styles.headerBtn,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.border,
              },
            ]}
          >
            <Feather name="more-horizontal" size={20} color={palette.onSurface} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
          {/* Preview */}
          <Animated.View
            entering={ZoomIn.springify().damping(12).delay(60)}
            style={[
              styles.preview,
              { borderColor: previewGradient[1] + "55" },
            ]}
          >
            <LinearGradient
              colors={previewGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {/* Frosted overlay for subtle depth */}
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "rgba(0,0,0,0.18)" },
              ]}
            />
            {/* Animated shimmer sweep */}
            <Animated.View
              pointerEvents="none"
              style={[styles.shimmer, shimmerStyle]}
            />
            <View style={styles.previewInner}>
              <View style={styles.previewIconRing}>
                <Feather
                  name={iconForKind(file.kind) as never}
                  size={64}
                  color="#fff"
                />
              </View>
              <Text style={styles.previewLabel}>
                {labelForKind(file.kind).toUpperCase()}
              </Text>
            </View>
          </Animated.View>

          {/* Name */}
          <Animated.View entering={FadeInDown.duration(380).delay(180)}>
            <Text
              testID="file-name"
              style={[styles.name, { color: palette.onSurface }]}
            >
              {file.name}
            </Text>
            <Text style={[styles.folder, { color: palette.onSurfaceSecondary }]}>
              {file.folder}
            </Text>
          </Animated.View>

          {/* Actions */}
          <Animated.View
            entering={FadeInDown.duration(380).delay(260)}
            style={styles.actions}
          >
            <Action
              icon="external-link"
              label="Open"
              onPress={() => showToast("Opening...")}
              testID="file-action-open"
            />
            <Action
              icon="share-2"
              label="Share"
              onPress={() => showToast("Share sheet")}
              testID="file-action-share"
            />
            <Action
              icon="star"
              label={fav ? "Starred" : "Star"}
              active={fav}
              onPress={() => {
                toggleFavorite(file.id);
                showToast(fav ? "Removed from favorites" : "Added to favorites");
              }}
              testID="file-action-favorite"
            />
            <Action
              icon="bookmark"
              label={pinned ? "Pinned" : "Pin"}
              active={pinned}
              onPress={() => {
                togglePin(file.id);
                showToast(pinned ? "Unpinned" : "Pinned to Home");
              }}
              testID="file-action-pin"
            />
          </Animated.View>

          {/* Metadata */}
          <View
            style={[
              styles.metaBox,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.divider,
              },
            ]}
          >
            <MetaRow label="Type" value={labelForKind(file.kind)} />
            <MetaRow label="Size" value={formatBytes(file.sizeBytes)} />
            <MetaRow label="Folder" value={file.folder} />
            <MetaRow label="Modified" value={formatRelative(file.modifiedAt)} />
            <MetaRow
              label="Created"
              value={formatRelative(file.createdAt)}
              last
            />
          </View>

          {/* Extracted text */}
          {text ? (
            <View>
              <Text
                style={[styles.sectionLabel, { color: palette.onSurfaceSecondary }]}
              >
                {file.ocrText ? "Extracted text (OCR)" : "Document content"}
              </Text>
              <View
                style={[
                  styles.textBox,
                  {
                    backgroundColor: palette.surfaceSecondary,
                    borderColor: palette.divider,
                  },
                ]}
              >
                <Text style={[styles.textBody, { color: palette.onSurface }]}>
                  {text}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Tags */}
          {file.tags.length > 0 ? (
            <View>
              <Text
                style={[styles.sectionLabel, { color: palette.onSurfaceSecondary }]}
              >
                Tags
              </Text>
              <View style={styles.tagWrap}>
                {file.tags.map((t) => {
                  const isUserAdded =
                    (state.fileTagsOverride[file.id] || []).some(
                      (x) => x.toLowerCase() === t.toLowerCase(),
                    );
                  return (
                    <TagPill
                      key={t}
                      label={t}
                      onPress={
                        isUserAdded
                          ? () => {
                              removeTagFromFile(file.id, t);
                              showToast(`Removed #${t}`);
                            }
                          : undefined
                      }
                    />
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Danger row */}
          <View style={{ gap: spacing.sm }}>
            <Pressable
              testID="file-action-rename"
              onPress={() => showToast("Rename coming soon")}
              style={[
                styles.bigBtn,
                {
                  backgroundColor: palette.surfaceSecondary,
                  borderColor: palette.divider,
                },
              ]}
            >
              <Feather name="edit-2" size={18} color={palette.onSurface} />
              <Text style={[styles.bigBtnText, { color: palette.onSurface }]}>
                Rename
              </Text>
            </Pressable>
            <Pressable
              testID="file-action-delete"
              onPress={() => {
                handleDelete();
                setTimeout(() => router.back(), 200);
              }}
              style={[
                styles.bigBtn,
                {
                  backgroundColor: palette.surfaceSecondary,
                  borderColor: palette.divider,
                },
              ]}
            >
              <Feather name="trash-2" size={18} color={palette.error} />
              <Text style={[styles.bigBtnText, { color: palette.error }]}>
                Delete
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        {/* Action Sheet */}
        <ActionSheet
          visible={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title={file.name}
          subtitle={file.folder}
          items={buildActions()}
        />

        {toast ? (
          <Animated.View
            testID="action-toast"
            entering={SlideInDown.springify().damping(14)}
            exiting={SlideOutDown.duration(220)}
            style={[
              styles.toast,
              {
                backgroundColor: palette.surfaceInverse,
              },
            ]}
          >
            <Pressable
              testID="toast-pressable"
              onPress={() => {
                if (undoRef.current) {
                  undoRef.current();
                  undoRef.current = null;
                }
              }}
            >
              <Text style={{ color: palette.onSurfaceInverse, fontWeight: "600" }}>
                {toast}
              </Text>
            </Pressable>
          </Animated.View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const Action: React.FC<{
  icon: string;
  label: string;
  onPress: () => void;
  active?: boolean;
  testID?: string;
}> = ({ icon, label, onPress, active, testID }) => {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        {
          backgroundColor: active
            ? palette.brandPrimary + "22"
            : palette.surfaceSecondary,
          borderColor: active ? palette.brandPrimary : palette.divider,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Feather
        name={icon as never}
        size={20}
        color={active ? palette.brandPrimary : palette.onSurface}
      />
      <Text
        style={[
          styles.actionLabel,
          { color: active ? palette.brandPrimary : palette.onSurface },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

const MetaRow: React.FC<{ label: string; value: string; last?: boolean }> = ({
  label,
  value,
  last,
}) => {
  const { palette } = useTheme();
  return (
    <View
      style={[
        styles.metaRow,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: palette.divider },
      ]}
    >
      <Text style={[styles.metaLabel, { color: palette.onSurfaceSecondary }]}>
        {label}
      </Text>
      <Text
        style={[styles.metaValue, { color: palette.onSurface }]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { ...typography.caption, fontWeight: "600" },
  preview: {
    height: 240,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  previewInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  previewIconRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  shimmer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 120,
    backgroundColor: "rgba(255,255,255,0.6)",
    transform: [{ skewX: "-18deg" }],
  },
  previewLabel: {
    ...typography.small,
    fontWeight: "700",
    letterSpacing: 2,
    color: "#fff",
  },
  name: { ...typography.title },
  folder: { ...typography.bodyRegular, marginTop: 4 },
  actions: { flexDirection: "row", gap: spacing.sm },
  action: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actionLabel: { ...typography.small, fontWeight: "600" },
  metaBox: { borderRadius: radius.md, borderWidth: StyleSheet.hairlineWidth },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
  },
  metaLabel: { ...typography.caption },
  metaValue: { ...typography.caption, fontWeight: "600", flexShrink: 1, marginLeft: spacing.md },
  sectionLabel: {
    ...typography.small,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  textBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  textBody: { ...typography.bodyRegular, lineHeight: 22 },
  tagWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  bigBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  bigBtnText: { ...typography.body },
  cta: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  ctaText: { ...typography.body, fontWeight: "700" },
  errorTitle: { ...typography.heading },
  toast: {
    position: "absolute",
    bottom: spacing.xl,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
});
