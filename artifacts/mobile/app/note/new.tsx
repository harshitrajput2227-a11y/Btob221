import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OrderNote, useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function NewNoteScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const { notes, addNote, updateNote } = useAppContext();

  const existing = params.id
    ? notes.find((n) => n.id === params.id)
    : null;

  const today = new Date();
  const todayStr = `${String(today.getDate()).padStart(2, "0")}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${today.getFullYear()}`;

  const [customerName, setCustomerName] = useState(existing?.customerName ?? "");
  const [content, setContent] = useState(existing?.content ?? "");
  const [followUpEnabled, setFollowUpEnabled] = useState(
    existing?.followUpEnabled ?? false
  );
  const [followUpDate, setFollowUpDate] = useState(
    existing?.followUpDate ?? todayStr
  );
  const [images, setImages] = useState<string[]>(existing?.images ?? []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const pickImage = async () => {
    if (Platform.OS === "web") {
      Alert.alert("", "Image picking not available on web");
      return;
    }
    const { status } =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("", "Permission required to access photos");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImages((prev) => [
        ...prev,
        ...result.assets.map((a) => a.uri),
      ]);
    }
  };

  const removeImage = (uri: string) => {
    setImages((prev) => prev.filter((i) => i !== uri));
  };

  const handleSave = () => {
    if (!content.trim() && !customerName.trim()) {
      Alert.alert("", t("required"));
      return;
    }

    const data: Omit<OrderNote, "id" | "createdAt"> = {
      customerName,
      content,
      followUpEnabled,
      followUpDate: followUpEnabled ? followUpDate : "",
      images,
    };

    if (existing) {
      updateNote(existing.id, data);
    } else {
      addNote(data);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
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
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {existing ? t("edit") : t("addNote")}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            {t("save")}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: bottomPad + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card colors={colors}>
            <FieldLabel label={t("customer")} colors={colors} />
            <TextInput
              style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
              value={customerName}
              onChangeText={setCustomerName}
              placeholder={t("enterName")}
              placeholderTextColor={colors.mutedForeground}
            />
          </Card>

          <Card colors={colors}>
            <View style={styles.noteHeaderRow}>
              <FieldLabel label={t("voiceNote")} colors={colors} />
              <TouchableOpacity
                style={[
                  styles.micBtn,
                  { backgroundColor: colors.primary + "22" },
                ]}
                onPress={() =>
                  Alert.alert(
                    "",
                    t("recordVoice"),
                    [{ text: "OK" }]
                  )
                }
              >
                <MaterialCommunityIcons
                  name="microphone"
                  size={16}
                  color={colors.primary}
                />
                <Text style={[styles.micText, { color: colors.primary }]}>
                  {t("recordVoice").split(" ").slice(0, 3).join(" ")}
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[
                styles.noteInput,
                {
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                },
              ]}
              value={content}
              onChangeText={setContent}
              placeholder={t("writeNote")}
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </Card>

          <Card colors={colors}>
            <View style={styles.followUpRow}>
              <View>
                <Text
                  style={[styles.followUpLabel, { color: colors.foreground }]}
                >
                  {t("enableFollowUp")}
                </Text>
              </View>
              <Switch
                value={followUpEnabled}
                onValueChange={setFollowUpEnabled}
                trackColor={{
                  false: colors.secondary,
                  true: colors.primary + "66",
                }}
                thumbColor={
                  followUpEnabled ? colors.primary : colors.mutedForeground
                }
              />
            </View>
            {followUpEnabled && (
              <View style={{ gap: 6 }}>
                <FieldLabel label={t("followUpDate")} colors={colors} />
                <TextInput
                  style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                  value={followUpDate}
                  onChangeText={setFollowUpDate}
                  placeholder="DD-MM-YYYY"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            )}
          </Card>

          <Card colors={colors}>
            <View style={styles.imageHeader}>
              <FieldLabel label={t("attachImage")} colors={colors} />
              <TouchableOpacity
                onPress={pickImage}
                style={[
                  styles.addImageBtn,
                  { backgroundColor: colors.primary + "22" },
                ]}
              >
                <MaterialCommunityIcons
                  name="image-plus"
                  size={16}
                  color={colors.primary}
                />
                <Text
                  style={[styles.addImageText, { color: colors.primary }]}
                >
                  {t("attachImage")}
                </Text>
              </TouchableOpacity>
            </View>
            {images.length > 0 ? (
              <View style={styles.imageGrid}>
                {images.map((uri) => (
                  <View key={uri} style={styles.imageWrap}>
                    <Image
                      source={{ uri }}
                      style={styles.imageThumb}
                      contentFit="cover"
                    />
                    <TouchableOpacity
                      style={[
                        styles.removeImage,
                        { backgroundColor: colors.destructive },
                      ]}
                      onPress={() => removeImage(uri)}
                    >
                      <MaterialCommunityIcons
                        name="close"
                        size={12}
                        color="#fff"
                      />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            ) : (
              <TouchableOpacity
                onPress={pickImage}
                style={[
                  styles.imagePlaceholder,
                  {
                    backgroundColor: colors.muted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="camera-plus-outline"
                  size={28}
                  color={colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.imagePlaceholderText,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {t("attachImage")}
                </Text>
              </TouchableOpacity>
            )}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Card({
  children,
  colors,
}: {
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        cStyles.wrap,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {children}
    </View>
  );
}

function FieldLabel({
  label,
  colors,
}: {
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Text style={[cStyles.label, { color: colors.mutedForeground }]}>
      {label}
    </Text>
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
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold" },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 8 },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  noteHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  micBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  micText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  noteInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minHeight: 120,
  },
  followUpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  followUpLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  imageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  addImageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  addImageText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  imageGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  imageWrap: { position: "relative" },
  imageThumb: { width: 80, height: 80, borderRadius: 8 },
  removeImage: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholder: {
    height: 90,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  imagePlaceholderText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});

const cStyles = StyleSheet.create({
  wrap: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
