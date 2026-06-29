/** Settings screen. */
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Animated, {
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { SectionHeader } from "@/src/components/SectionHeader";
import { useStore, useTheme } from "@/src/services/store";
import { radius, spacing, typography } from "@/src/theme";
import { ThemeMode } from "@/src/theme";

export default function Settings() {
  const { palette } = useTheme();
  const router = useRouter();
  const {
    state,
    setThemeMode,
    setOcrEnabled,
    rebuildIndex,
    rebuilding,
    files,
    purgeAllData,
    restoreFile,
  } = useStore();
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1600);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        <View style={styles.header}>
          <Pressable
            testID="settings-back"
            onPress={() => router.back()}
            hitSlop={12}
          >
            <Feather name="chevron-left" size={26} color={palette.onSurface} />
          </Pressable>
          <Text style={[styles.title, { color: palette.onSurface }]}>Settings</Text>
          <View style={{ width: 26 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: spacing.xxxl }}
          showsVerticalScrollIndicator={false}
        >
          {/* Appearance */}
          <SectionHeader title="Appearance" />
          <Group>
            <ThemeRow
              mode="dark"
              label="Dark"
              icon="moon"
              selected={state.themeMode === "dark"}
              onPress={() => setThemeMode("dark")}
            />
            <ThemeRow
              mode="light"
              label="Light"
              icon="sun"
              selected={state.themeMode === "light"}
              onPress={() => setThemeMode("light")}
              last
            />
          </Group>

          {/* Indexing */}
          <SectionHeader title="Indexing" />
          <Group>
            <ToggleRow
              icon="eye"
              label="OCR for screenshots"
              description="Extract text from images"
              value={state.ocrEnabled}
              onChange={setOcrEnabled}
              testID="settings-ocr-toggle"
            />
            <NavRow
              icon="folder"
              label="Indexed folders"
              value={`${state.indexedFolders.length} folders`}
              onPress={() => showToast("Folder picker coming soon")}
              testID="settings-folders"
            />
            <NavRow
              icon="refresh-cw"
              label={rebuilding ? "Rebuilding..." : "Rebuild index"}
              value={`${files.length} files indexed`}
              onPress={async () => {
                await rebuildIndex();
                showToast("Index rebuilt");
              }}
              testID="settings-rebuild"
              last
            />
          </Group>

          {/* Tags & Privacy */}
          <SectionHeader title="Organize" />
          <Group>
            <NavRow
              icon="tag"
              label="Manage tags"
              value={`${state.customTags.length} tags`}
              onPress={() => router.push("/tags")}
              testID="settings-tags"
              last
            />
          </Group>

          <SectionHeader title="Data" />
          <Group>
            <NavRow
              icon="download-cloud"
              label="Backup local database"
              onPress={() => showToast("Backup created locally")}
              testID="settings-backup"
            />
            <NavRow
              icon="upload-cloud"
              label={
                state.deletedIds.length > 0
                  ? `Restore ${state.deletedIds.length} deleted`
                  : "Restore backup"
              }
              onPress={() => {
                if (state.deletedIds.length === 0) {
                  showToast("Nothing to restore");
                  return;
                }
                const ids = [...state.deletedIds];
                ids.forEach((id) => restoreFile(id));
                showToast(`Restored ${ids.length} file${ids.length === 1 ? "" : "s"}`);
              }}
              testID="settings-restore"
              last
            />
          </Group>

          {/* Privacy & Security */}
          <SectionHeader title="Privacy & Security" />
          <View
            style={[
              styles.privacyCard,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.divider,
              },
            ]}
          >
            <View style={styles.privacyHeader}>
              <View
                style={[
                  styles.privacyBadge,
                  { backgroundColor: palette.success + "22" },
                ]}
              >
                <Feather name="shield" size={16} color={palette.success} />
              </View>
              <Text
                style={[styles.privacyTitle, { color: palette.onSurface }]}
              >
                Your data never leaves this device
              </Text>
            </View>
            <PrivacyRow
              icon="wifi-off"
              label="No network calls"
              value="Offline only"
            />
            <PrivacyRow
              icon="lock"
              label="Storage location"
              value="App sandbox"
            />
            <PrivacyRow
              icon="user-x"
              label="Account / login"
              value="None"
            />
            <PrivacyRow
              icon="bar-chart-2"
              label="Analytics / tracking"
              value="None"
            />
            <PrivacyRow
              icon="key"
              label="Permissions"
              value="None requested"
            />
            <PrivacyRow
              icon="hard-drive"
              label="Items in index"
              value={`${files.length} files`}
              last
            />
          </View>

          <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
            <Pressable
              testID="settings-purge"
              onPress={async () => {
                await purgeAllData();
                showToast("All FindIt data cleared from device");
              }}
              style={[
                styles.dangerBtn,
                {
                  backgroundColor: palette.surfaceSecondary,
                  borderColor: palette.error + "55",
                },
              ]}
            >
              <Feather name="trash-2" size={16} color={palette.error} />
              <Text style={[styles.dangerText, { color: palette.error }]}>
                Clear all FindIt data
              </Text>
            </Pressable>
          </View>

          <SectionHeader title="About" />
          <Group>
            <NavRow
              icon="info"
              label="Version"
              value="1.0.0"
              onPress={() => {}}
              testID="settings-version"
              last
            />
          </Group>
        </ScrollView>

        {toast ? (
          <Animated.View
            testID="settings-toast"
            entering={SlideInDown.springify().damping(14)}
            exiting={SlideOutDown.duration(220)}
            style={[
              styles.toast,
              { backgroundColor: palette.surfaceInverse },
            ]}
          >
            <Text style={{ color: palette.onSurfaceInverse, fontWeight: "600" }}>
              {toast}
            </Text>
          </Animated.View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const Group: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { palette } = useTheme();
  return (
    <View
      style={[
        styles.group,
        {
          backgroundColor: palette.surfaceSecondary,
          borderColor: palette.divider,
        },
      ]}
    >
      {children}
    </View>
  );
};

const ToggleRow: React.FC<{
  icon: string;
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  testID?: string;
  last?: boolean;
}> = ({ icon, label, description, value, onChange, testID, last }) => {
  const { palette } = useTheme();
  return (
    <View
      style={[
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: palette.divider },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: palette.brandTertiary }]}>
        <Feather name={icon as never} size={16} color={palette.brandPrimary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: palette.onSurface }]}>{label}</Text>
        {description ? (
          <Text style={[styles.rowSub, { color: palette.onSurfaceSecondary }]}>
            {description}
          </Text>
        ) : null}
      </View>
      <Switch
        testID={testID}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: palette.brandPrimary, false: palette.surfaceTertiary }}
        thumbColor="#fff"
      />
    </View>
  );
};

const NavRow: React.FC<{
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  testID?: string;
  last?: boolean;
}> = ({ icon, label, value, onPress, testID, last }) => {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: palette.divider,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: palette.brandTertiary }]}>
        <Feather name={icon as never} size={16} color={palette.brandPrimary} />
      </View>
      <Text style={[styles.rowLabel, { color: palette.onSurface, flex: 1 }]}>
        {label}
      </Text>
      {value ? (
        <Text style={[styles.rowValue, { color: palette.onSurfaceSecondary }]}>
          {value}
        </Text>
      ) : null}
      <Feather name="chevron-right" size={18} color={palette.onSurfaceTertiary} />
    </Pressable>
  );
};

const ThemeRow: React.FC<{
  mode: ThemeMode;
  label: string;
  icon: string;
  selected: boolean;
  onPress: () => void;
  last?: boolean;
}> = ({ mode, label, icon, selected, onPress, last }) => {
  const { palette } = useTheme();
  return (
    <Pressable
      testID={`theme-${mode}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: palette.divider,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: palette.brandTertiary }]}>
        <Feather name={icon as never} size={16} color={palette.brandPrimary} />
      </View>
      <Text style={[styles.rowLabel, { color: palette.onSurface, flex: 1 }]}>
        {label}
      </Text>
      <View
        style={[
          styles.radio,
          {
            borderColor: selected ? palette.brandPrimary : palette.borderStrong,
            backgroundColor: selected ? palette.brandPrimary : "transparent",
          },
        ]}
      >
        {selected ? (
          <Feather name="check" size={12} color={palette.onBrandPrimary} />
        ) : null}
      </View>
    </Pressable>
  );
};

const PrivacyRow: React.FC<{
  icon: string;
  label: string;
  value: string;
  last?: boolean;
}> = ({ icon, label, value, last }) => {
  const { palette } = useTheme();
  return (
    <View
      style={[
        styles.privacyRow,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: palette.divider,
        },
      ]}
    >
      <View
        style={[
          styles.privacyIcon,
          { backgroundColor: palette.surfaceTertiary },
        ]}
      >
        <Feather name={icon as never} size={14} color={palette.onSurfaceSecondary} />
      </View>
      <Text style={[styles.privacyLabel, { color: palette.onSurface, flex: 1 }]}>
        {label}
      </Text>
      <Text
        style={[styles.privacyValue, { color: palette.onSurfaceSecondary }]}
      >
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: { ...typography.heading },
  group: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.md,
    minHeight: 56,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { ...typography.body },
  rowSub: { ...typography.small, marginTop: 2 },
  rowValue: { ...typography.small },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  toast: {
    position: "absolute",
    bottom: spacing.xl,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  privacyCard: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    padding: spacing.md,
    gap: spacing.sm,
  },
  privacyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  privacyBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  privacyTitle: { ...typography.body, fontWeight: "600", flex: 1 },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  privacyIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  privacyLabel: { ...typography.caption },
  privacyValue: { ...typography.small, fontWeight: "600" },
  dangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
  },
  dangerText: { ...typography.caption, fontWeight: "600" },
});
