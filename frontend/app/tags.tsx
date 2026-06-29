/** Tags management screen. */
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useStore, useTheme } from "@/src/services/store";
import { radius, spacing, typography } from "@/src/theme";

export default function Tags() {
  const { palette } = useTheme();
  const router = useRouter();
  const { state, addCustomTag, removeCustomTag, files } = useStore();
  const [input, setInput] = useState("");

  const counts = React.useMemo(() => {
    const m: Record<string, number> = {};
    for (const f of files) {
      for (const t of f.tags) m[t.toLowerCase()] = (m[t.toLowerCase()] || 0) + 1;
    }
    return m;
  }, [files]);

  const add = () => {
    const t = input.trim();
    if (!t) return;
    addCustomTag(t);
    setInput("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: palette.surface }}
    >
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Pressable testID="tags-back" onPress={() => router.back()} hitSlop={12}>
            <Feather name="chevron-left" size={26} color={palette.onSurface} />
          </Pressable>
          <Text style={[styles.title, { color: palette.onSurface }]}>Tags</Text>
          <View style={{ width: 26 }} />
        </View>

        <View style={styles.inputRow}>
          <View
            style={[
              styles.inputBox,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.border,
              },
            ]}
          >
            <Feather name="hash" size={16} color={palette.onSurfaceSecondary} />
            <TextInput
              testID="tags-input"
              value={input}
              onChangeText={setInput}
              placeholder="Create a new tag"
              placeholderTextColor={palette.onSurfaceSecondary}
              style={[styles.input, { color: palette.onSurface }]}
              onSubmitEditing={add}
              returnKeyType="done"
              autoCapitalize="words"
              selectionColor={palette.brandPrimary}
            />
          </View>
          <Pressable
            testID="tags-add"
            onPress={add}
            disabled={!input.trim()}
            style={[
              styles.addBtn,
              {
                backgroundColor: input.trim()
                  ? palette.brandPrimary
                  : palette.surfaceTertiary,
              },
            ]}
          >
            <Feather
              name="plus"
              size={18}
              color={input.trim() ? palette.onBrandPrimary : palette.onSurfaceSecondary}
            />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
          {state.customTags.length === 0 ? (
            <Text
              style={[
                styles.emptyText,
                { color: palette.onSurfaceSecondary },
              ]}
            >
              No tags yet. Create your first tag above.
            </Text>
          ) : (
            state.customTags.map((tag) => (
              <View
                key={tag}
                style={[
                  styles.tagRow,
                  {
                    backgroundColor: palette.surfaceSecondary,
                    borderColor: palette.divider,
                  },
                ]}
              >
                <View
                  style={[
                    styles.tagIcon,
                    { backgroundColor: palette.brandTertiary },
                  ]}
                >
                  <Feather name="tag" size={14} color={palette.brandPrimary} />
                </View>
                <Text style={[styles.tagName, { color: palette.onSurface }]}>
                  #{tag}
                </Text>
                <Text style={[styles.tagCount, { color: palette.onSurfaceSecondary }]}>
                  {counts[tag.toLowerCase()] || 0} files
                </Text>
                <Pressable
                  testID={`tags-remove-${tag}`}
                  onPress={() => removeCustomTag(tag)}
                  hitSlop={10}
                >
                  <Feather name="x" size={18} color={palette.onSurfaceSecondary} />
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: { ...typography.heading },
  inputRow: {
    flexDirection: "row",
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    height: 48,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  input: { flex: 1, ...typography.body },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: { ...typography.bodyRegular, textAlign: "center", padding: spacing.xl },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  tagIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  tagName: { ...typography.body, flex: 1 },
  tagCount: { ...typography.small },
});
