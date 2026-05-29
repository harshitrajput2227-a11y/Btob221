import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Language } from "@/constants/i18n";
import { useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { companyName, setCompanyName, language, setLanguage } = useAppContext();

  const [localName, setLocalName] = useState(companyName);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleSaveName = () => {
    setCompanyName(localName.trim());
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleLangSwitch = (lang: Language) => {
    setLanguage(lang);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.foreground}
          />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t("settings")}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <SectionTitle label={t("companyName").toUpperCase()} colors={colors} />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
            {t("companyName")}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.foreground,
                borderColor: colors.border,
                backgroundColor: colors.input,
              },
            ]}
            value={localName}
            onChangeText={setLocalName}
            placeholder={t("yourCompanyName")}
            placeholderTextColor={colors.mutedForeground}
            returnKeyType="done"
            onSubmitEditing={handleSaveName}
          />
          <TouchableOpacity
            onPress={handleSaveName}
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name="check"
              size={16}
              color={colors.primaryForeground}
            />
            <Text
              style={[styles.saveBtnText, { color: colors.primaryForeground }]}
            >
              {t("save")}
            </Text>
          </TouchableOpacity>
          {companyName ? (
            <View style={styles.currentRow}>
              <MaterialCommunityIcons
                name="office-building-outline"
                size={14}
                color={colors.primary}
              />
              <Text style={[styles.currentName, { color: colors.primary }]}>
                {companyName}
              </Text>
            </View>
          ) : null}
        </View>

        <SectionTitle label={t("language").toUpperCase()} colors={colors} />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.langRow}>
            <LangOption
              label="English"
              sublabel="EN"
              icon="alphabetical"
              active={language === "en"}
              colors={colors}
              onPress={() => handleLangSwitch("en")}
            />
            <View style={{ width: 10 }} />
            <LangOption
              label="हिंदी"
              sublabel="HI"
              icon="alphabetical-variant"
              active={language === "hi"}
              colors={colors}
              onPress={() => handleLangSwitch("hi")}
            />
          </View>
          <Text style={[styles.langNote, { color: colors.mutedForeground }]}>
            {language === "en"
              ? "App interface displayed in English"
              : "ऐप इंटरफेस हिंदी में प्रदर्शित"}
          </Text>
        </View>

        <SectionTitle label="ABOUT" colors={colors} />
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <AboutRow
            icon="package-variant-closed"
            label="Version"
            value="1.0.0"
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <AboutRow
            icon="shield-check-outline"
            label="Data Storage"
            value="Local device only"
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <AboutRow
            icon="translate"
            label="Languages"
            value="English • हिंदी"
            colors={colors}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function SectionTitle({
  label,
  colors,
}: {
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Text style={[stStyles.text, { color: colors.mutedForeground }]}>
      {label}
    </Text>
  );
}

function LangOption({
  label,
  sublabel,
  icon,
  active,
  colors,
  onPress,
}: {
  label: string;
  sublabel: string;
  icon: string;
  active: boolean;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        loStyles.wrap,
        {
          flex: 1,
          backgroundColor: active ? colors.primary + "22" : colors.secondary,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
      activeOpacity={0.8}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={22}
        color={active ? colors.primary : colors.mutedForeground}
      />
      <Text
        style={[
          loStyles.label,
          { color: active ? colors.primary : colors.foreground },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[loStyles.sublabel, { color: colors.mutedForeground }]}
      >
        {sublabel}
      </Text>
      {active && (
        <MaterialCommunityIcons
          name="check-circle"
          size={14}
          color={colors.primary}
        />
      )}
    </TouchableOpacity>
  );
}

function AboutRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={arStyles.row}>
      <MaterialCommunityIcons
        name={icon as any}
        size={18}
        color={colors.mutedForeground}
      />
      <Text style={[arStyles.label, { color: colors.foreground }]}>
        {label}
      </Text>
      <Text style={[arStyles.value, { color: colors.mutedForeground }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  title: { fontSize: 20, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 16, paddingTop: 16 },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 10,
  },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  saveBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  currentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  currentName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  langRow: { flexDirection: "row" },
  langNote: { fontSize: 12, fontFamily: "Inter_400Regular" },
  divider: { height: StyleSheet.hairlineWidth },
});

const stStyles = StyleSheet.create({
  text: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.3,
    marginBottom: 8,
    marginTop: 16,
  },
});

const loStyles = StyleSheet.create({
  wrap: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  label: { fontSize: 15, fontFamily: "Inter_700Bold" },
  sublabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
});

const arStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  label: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  value: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
