/** Onboarding — premium intro and folder selection. */
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { DEFAULT_INDEXED_FOLDERS } from "@/src/data/seed";
import { useStore, useTheme } from "@/src/services/store";
import { brandAccents, radius, spacing, typography } from "@/src/theme";
import { AuroraBackground } from "@/src/components/AuroraBackground";

export default function Onboarding() {
  const { palette } = useTheme();
  const router = useRouter();
  const { setOnboarded, setIndexedFolders } = useStore();

  const [step, setStep] = useState<"welcome" | "folders">("welcome");
  const [selected, setSelected] = useState<string[]>(DEFAULT_INDEXED_FOLDERS);

  const toggleFolder = (name: string) => {
    setSelected((s) =>
      s.includes(name) ? s.filter((x) => x !== name) : [...s, name],
    );
  };

  const finish = () => {
    setIndexedFolders(selected);
    setOnboarded(true);
    router.replace("/home");
  };

  if (step === "welcome") {
    return (
      <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
        <AuroraBackground
          intensity="vivid"
          height={520}
          colors={[
            brandAccents.ember,
            brandAccents.magenta,
            brandAccents.violet,
            brandAccents.gold,
          ]}
        />
        <LinearGradient
          colors={["transparent", palette.surface]}
          style={styles.bottomScrim}
          pointerEvents="none"
        />
        <SafeAreaView style={styles.welcomeContent} edges={["top", "bottom"]}>
          <View style={styles.logoWrap}>
            <Animated.View
              entering={ZoomIn.springify().damping(12).delay(80)}
              style={[
                styles.logoCircle,
                {
                  backgroundColor: palette.brandPrimary + "22",
                  borderColor: palette.brandPrimary + "55",
                },
              ]}
            >
              <Feather name="search" size={36} color={palette.brandPrimary} />
            </Animated.View>
            <Animated.Text
              entering={FadeInUp.duration(500).delay(260)}
              style={[styles.brand, { color: palette.onSurface }]}
            >
              FindIt
            </Animated.Text>
            <Animated.Text
              entering={FadeInUp.duration(500).delay(380)}
              style={[styles.tagline, { color: palette.onSurfaceSecondary }]}
            >
              Search anything you&apos;ve saved.
            </Animated.Text>
          </View>

          <View style={styles.featureList}>
            <Animated.View entering={FadeInDown.duration(500).delay(520)}>
              <Feature
                icon="zap"
                title="Instant Search"
                body="Find any file, screenshot or PDF in milliseconds — natural language, typos welcome."
              />
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(500).delay(640)}>
              <Feature
                icon="shield"
                title="100% Offline"
                body="Everything stays on your device. No accounts, no cloud, no tracking."
              />
            </Animated.View>
            <Animated.View entering={FadeInDown.duration(500).delay(760)}>
              <Feature
                icon="eye"
                title="OCR Built-in"
                body="Search the text inside your screenshots — amazon receipts, wifi passwords, code."
              />
            </Animated.View>
          </View>

          <Animated.View entering={FadeIn.duration(500).delay(900)} style={styles.ctaWrap}>
            <Pressable
              testID="onboarding-get-started"
              onPress={() => setStep("folders")}
              style={({ pressed }) => [
                styles.cta,
                {
                  backgroundColor: palette.brandPrimary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[styles.ctaText, { color: palette.onBrandPrimary }]}>
                Get Started
              </Text>
              <Feather name="arrow-right" size={18} color={palette.onBrandPrimary} />
            </Pressable>
            <Text style={[styles.privacy, { color: palette.onSurfaceTertiary }]}>
              Privacy First · No account required
            </Text>
          </Animated.View>
        </SafeAreaView>
      </View>
    );
  }

  // folders step
  return (
    <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={styles.foldersHeader}>
          <Pressable
            testID="onboarding-back"
            onPress={() => setStep("welcome")}
            hitSlop={12}
          >
            <Feather name="chevron-left" size={24} color={palette.onSurface} />
          </Pressable>
          <Text style={[styles.foldersTitle, { color: palette.onSurface }]}>
            Choose folders to index
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <Text style={[styles.foldersSub, { color: palette.onSurfaceSecondary }]}>
          We&apos;ll scan these locations for files, screenshots and documents.
          You can change this later in Settings.
        </Text>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}>
          {DEFAULT_INDEXED_FOLDERS.concat(["Work", "Personal"]).map((name) => {
            const on = selected.includes(name);
            return (
              <Pressable
                key={name}
                testID={`folder-toggle-${name.toLowerCase()}`}
                onPress={() => toggleFolder(name)}
                style={[
                  styles.folderRow,
                  {
                    backgroundColor: palette.surfaceSecondary,
                    borderColor: on ? palette.brandPrimary : palette.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.folderIcon,
                    {
                      backgroundColor: on
                        ? palette.brandPrimary + "22"
                        : palette.surfaceTertiary,
                    },
                  ]}
                >
                  <Feather
                    name="folder"
                    size={18}
                    color={on ? palette.brandPrimary : palette.onSurfaceSecondary}
                  />
                </View>
                <Text style={[styles.folderName, { color: palette.onSurface }]}>
                  {name}
                </Text>
                <View
                  style={[
                    styles.check,
                    {
                      backgroundColor: on ? palette.brandPrimary : "transparent",
                      borderColor: on ? palette.brandPrimary : palette.borderStrong,
                    },
                  ]}
                >
                  {on ? (
                    <Feather name="check" size={14} color={palette.onBrandPrimary} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ padding: spacing.lg }}>
          <Pressable
            testID="onboarding-finish"
            onPress={finish}
            disabled={selected.length === 0}
            style={[
              styles.cta,
              {
                backgroundColor:
                  selected.length === 0
                    ? palette.surfaceTertiary
                    : palette.brandPrimary,
              },
            ]}
          >
            <Text
              style={[
                styles.ctaText,
                {
                  color:
                    selected.length === 0
                      ? palette.onSurfaceSecondary
                      : palette.onBrandPrimary,
                },
              ]}
            >
              Start Indexing ({selected.length})
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const Feature: React.FC<{ icon: string; title: string; body: string }> = ({
  icon,
  title,
  body,
}) => {
  const { palette } = useTheme();
  return (
    <View style={styles.feature}>
      <View
        style={[
          styles.featureIcon,
          {
            backgroundColor: palette.brandTertiary,
          },
        ]}
      >
        <Feather name={icon as never} size={18} color={palette.brandPrimary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.featureTitle, { color: palette.onSurface }]}>
          {title}
        </Text>
        <Text style={[styles.featureBody, { color: palette.onSurfaceSecondary }]}>
          {body}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  gradientTop: { position: "absolute", top: 0, left: 0, right: 0, height: 320 },
  bottomScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 280,
    height: 280,
  },
  welcomeContent: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: "space-between",
  },
  logoWrap: { alignItems: "center", marginTop: spacing.xxxl, gap: spacing.md },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  brand: { ...typography.display, fontSize: 40, marginTop: spacing.md },
  tagline: { ...typography.bodyRegular, textAlign: "center" },
  featureList: { gap: spacing.lg },
  feature: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: { ...typography.body, marginBottom: 4 },
  featureBody: { ...typography.small, lineHeight: 18 },
  ctaWrap: { gap: spacing.md, alignItems: "center", paddingBottom: spacing.lg },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    gap: spacing.sm,
    width: "100%",
  },
  ctaText: { ...typography.body, fontWeight: "700" },
  privacy: { ...typography.small },
  foldersHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  foldersTitle: { ...typography.heading },
  foldersSub: {
    ...typography.bodyRegular,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  folderRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.md,
  },
  folderIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  folderName: { ...typography.body, flex: 1 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
