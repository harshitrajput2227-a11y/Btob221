import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Quotation, useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

const STATUS_COLORS = (colors: ReturnType<typeof useColors>) => ({
  draft: { bg: colors.secondary, text: colors.mutedForeground },
  sent: { bg: "#1C2B3A", text: colors.primary },
  accepted: { bg: "#0E2A1C", text: colors.success },
  rejected: { bg: "#2A0E0E", text: colors.destructive },
});

export default function QuotationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { quotations, deleteQuotation } = useAppContext();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "draft" | "sent" | "accepted" | "rejected"
  >("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = quotations.filter((q) => {
    const matchSearch =
      q.customerName.toLowerCase().includes(search.toLowerCase()) ||
      q.quotationNumber.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || q.status === filter;
    return matchSearch && matchFilter;
  });

  const handleDelete = (id: string) => {
    Alert.alert(t("delete"), t("deleteConfirm"), [
      { text: t("no"), style: "cancel" },
      {
        text: t("yes"),
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteQuotation(id);
        },
      },
    ]);
  };

  const calcTotal = (q: Quotation) => {
    return q.items.reduce((sum, item) => {
      const sub = item.quantity * item.unitPrice;
      return sum + sub + sub * (item.gstRate / 100);
    }, 0);
  };

  const statusColors = STATUS_COLORS(colors);

  const filters: Array<{ key: typeof filter; label: string }> = [
    { key: "all", label: t("all") },
    { key: "draft", label: t("draft") },
    { key: "sent", label: t("sent") },
    { key: "accepted", label: t("accepted") },
    { key: "rejected", label: t("rejected") },
  ];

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
          {t("quotations")}
        </Text>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/quotation/new");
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

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  filter === f.key ? colors.primary : colors.secondary,
                borderColor:
                  filter === f.key ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterLabel,
                {
                  color:
                    filter === f.key
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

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
              name="file-document-outline"
              size={44}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t("noQuotations")}
            </Text>
            <Text
              style={[styles.emptyHint, { color: colors.mutedForeground }]}
            >
              {t("createFirst")}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const sc = statusColors[item.status] ?? statusColors.draft;
          const total = calcTotal(item);
          return (
            <TouchableOpacity
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/quotation/new",
                  params: { id: item.id },
                })
              }
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.cardTitle, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {item.customerName || t("customer")}
                  </Text>
                  <Text
                    style={[styles.cardSub, { color: colors.mutedForeground }]}
                  >
                    #{item.quotationNumber} · {item.date}
                  </Text>
                </View>
                <View
                  style={[styles.badge, { backgroundColor: sc.bg }]}
                >
                  <Text style={[styles.badgeText, { color: sc.text }]}>
                    {t(item.status as any)}
                  </Text>
                </View>
              </View>
              <View style={styles.cardBottom}>
                <Text
                  style={[styles.cardAmount, { color: colors.primary }]}
                >
                  ₹{total.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </Text>
                <Text
                  style={[styles.cardMeta, { color: colors.mutedForeground }]}
                >
                  {item.items.length} item{item.items.length !== 1 ? "s" : ""}
                </Text>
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
          );
        }}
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
  title: {
    flex: 1,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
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
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  filterLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  list: { paddingHorizontal: 16, gap: 8 },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start" },
  cardTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  cardSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardAmount: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    flex: 1,
  },
  cardMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginRight: 12,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  emptyHint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
});
