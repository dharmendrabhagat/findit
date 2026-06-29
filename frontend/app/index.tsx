/** Entry redirect — routes to onboarding or home based on persisted flag. */
import { Redirect } from "expo-router";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useStore, useTheme } from "@/src/services/store";

export default function Index() {
  const { ready, state } = useStore();
  const { palette } = useTheme();

  if (!ready) {
    return (
      <View style={[styles.wrap, { backgroundColor: palette.surface }]}>
        <ActivityIndicator color={palette.brandPrimary} />
      </View>
    );
  }
  return <Redirect href={state.onboarded ? "/home" : "/onboarding"} />;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center" },
});
