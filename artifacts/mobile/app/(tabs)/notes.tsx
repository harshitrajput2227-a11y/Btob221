import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function NotesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { notes, deleteNote } = useAppContext();
  const [search, setSearch] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const customers = Array.from(new Set(notes.map((n) => n.customerName))).filter(Boolean);
  const [activeCustomer, setActiveCustomer] = useState<string>("all");

  const filtered = notes.filter((n) => {
    const matchSearch =
      n.customerName.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    const matchCustomer =
      activeCustomer === "all" || n.customerName === activeCustomer;
    return matchSearch && matchCustomer;
  });

  const handleDelete = (id: string) => {
    Alert.alert(t("delete"), t("deleteConfirm"), [
      { text: t("no"), style: "cancel" },
      {
        text: t("yes"),
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteNote(id);
        },
      },
    ]);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t("notes")}
        </Text>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/note/new");
          }}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={[styles.searchBar, { borderColor: colors.border }]}>
        <MaterialCommunityIcons
          name="magnify"
          size={18}
          color={colors.mutedForeground}
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder={t("search") + "..."}
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {customers.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.customerFilter}
        >
          <TouchableOpacity
            onPress={() => setActiveCustomer("all")}
            style={[
              styles.customerChip,
              {
                backgroundColor:
                  activeCustomer === "all" ? colors.primary : colors.secondary,
                borderColor:
                  activeCustomer === "all" ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.customerChipText,
                {
                  color:
                    activeCustomer === "all"
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              {t("all")}
            </Text>
          </TouchableOpacity>
          {customers.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setActiveCustomer(c)}
              style={[
                styles.customerChip,
                {
                  backgroundColor:
                    activeCustomer === c ? colors.primary : colors.secondary,
                  borderColor:
                    activeCustomer === c ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.customerChipText,
                  {
                    color:
                      activeCustomer === c
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad + 80 },
        ]}
        scrollEnabled={!!filtered.length}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="note-text-outline"
              size={44}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t("noNotes")}
            </Text>
            <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
              {t("createFirst")}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: item.followUpEnabled
                  ? colors.primary + "44"
                  : colors.border,
              },
            ]}
            activeOpacity={0.8}
            onPress={() =>
              router.push({ pathname: "/note/new", params: { id: item.id } })
            }
          >
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.customerName, { color: colors.primary }]}
                  numberOfLines={1}
                >
                  {item.customerName || t("customer")}
                </Text>
                <Text
                  style={[styles.noteContent, { color: colors.foreground }]}
                  numberOfLines={2}
                >
                  {item.content}
                </Text>
              </View>
              {item.images.length > 0 && (
                <Image
                  source={{ uri: item.images[0] }}
                  style={styles.thumbnail}
                  contentFit="cover"
                />
              )}
            </View>

            {item.images.length > 1 && (
              <Text
                style={[styles.imageCount, { color: colors.mutedForeground }]}
              >
                +{item.images.length - 1} more image
                {item.images.length - 1 !== 1 ? "s" : ""}
              </Text>
            )}

            <View style={styles.cardFooter}>
              <Text
                style={[styles.dateText, { color: colors.mutedForeground }]}
              >
                {formatDate(item.createdAt)}
              </Text>
              {item.followUpEnabled && item.followUpDate && (
                <View
                  style={[
                    styles.followUpBadge,
                    { backgroundColor: colors.primary + "22" },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="bell-outline"
                    size={11}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.followUpText, { color: colors.primary }]}
                  >
                    {item.followUpDate}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { flex: 1, fontSize: 22, fontFamily: "Inter_700Bold" },
  fab: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: "#141926",
  },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  customerFilter: {
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
    paddingVertical: 2,
  },
  customerChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  customerChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 16, gap: 8 },
  card: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 8 },
  cardTop: { flexDirection: "row", gap: 10 },
  customerName: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  noteContent: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  thumbnail: { width: 60, height: 60, borderRadius: 8 },
  imageCount: { fontSize: 11, fontFamily: "Inter_400Regular" },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateText: { flex: 1, fontSize: 11, fontFamily: "Inter_400Regular" },
  followUpBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  followUpText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyHint: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
