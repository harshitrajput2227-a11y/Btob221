import { BlurView } from "expo-blur";
import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { Icon, Label, NativeTabs } from "expo-router/unstable-native-tabs";
import { SymbolView } from "expo-symbols";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/context/AppContext";

function NativeTabLayout() {
  const t = useTranslation();
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "square.grid.2x2", selected: "square.grid.2x2.fill" }} />
        <Label>{t("dashboard")}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="quotations">
        <Icon sf={{ default: "doc.text", selected: "doc.text.fill" }} />
        <Label>{t("quotations")}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="payments">
        <Icon sf={{ default: "creditcard", selected: "creditcard.fill" }} />
        <Label>{t("payments")}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="inventory">
        <Icon sf={{ default: "shippingbox", selected: "shippingbox.fill" }} />
        <Label>{t("inventory")}</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="notes">
        <Icon sf={{ default: "note.text", selected: "note.text" }} />
        <Label>{t("notes")}</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const t = useTranslation();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const isDark = colorScheme === "dark";
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: "Inter_500Medium",
          marginBottom: 2,
        },
        tabBarStyle: {
          position: "absolute",
          backgroundColor: isIOS ? "transparent" : "#0F1420",
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          paddingBottom: isWeb ? 8 : insets.bottom,
          height: isWeb ? 84 : 56 + insets.bottom,
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={90}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View
              style={[StyleSheet.absoluteFill, { backgroundColor: "#0F1420" }]}
            />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("dashboard"),
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="square.grid.2x2.fill" tintColor={color} size={size} />
            ) : (
              <MaterialCommunityIcons name="view-grid" size={size} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="quotations"
        options={{
          title: t("quotations"),
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="doc.text.fill" tintColor={color} size={size} />
            ) : (
              <MaterialCommunityIcons name="file-document-outline" size={size} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          title: t("payments"),
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="creditcard.fill" tintColor={color} size={size} />
            ) : (
              <MaterialCommunityIcons name="cash-multiple" size={size} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: t("inventory"),
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="shippingbox.fill" tintColor={color} size={size} />
            ) : (
              <MaterialCommunityIcons name="package-variant-closed" size={size} color={color} />
            ),
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: t("notes"),
          tabBarIcon: ({ color, size }) =>
            isIOS ? (
              <SymbolView name="note.text" tintColor={color} size={size} />
            ) : (
              <MaterialCommunityIcons name="note-text-outline" size={size} color={color} />
            ),
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
