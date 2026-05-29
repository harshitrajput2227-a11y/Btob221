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

import { InventoryItem, useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function InventoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { inventory, deleteInventoryItem, adjustStock } = useAppContext();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = inventory.filter((item) => {
    const matchSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());
    if (filter === "low")
      return (
        matchSearch &&
        item.quantity > 0 &&
        item.quantity <= item.lowStockThreshold
      );
    if (filter === "out") return matchSearch && item.quantity === 0;
    return matchSearch;
  });

  const lowCount = inventory.filter(
    (i) => i.quantity > 0 && i.quantity <= i.lowStockThreshold
  ).length;
  const outCount = inventory.filter((i) => i.quantity === 0).length;

  const handleDelete = (id: string) => {
    Alert.alert(t("delete"), t("deleteConfirm"), [
      { text: t("no"), style: "cancel" },
      {
        text: t("yes"),
        style: "destructive",
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteInventoryItem(id);
        },
      },
    ]);
  };

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0)
      return {
        label: t("outOfStock"),
        bg: "#2A0E0E",
        text: colors.destructive,
        icon: "close-circle-outline",
      };
    if (item.quantity <= item.lowStockThreshold)
      return {
        label: t("lowStock"),
        bg: "#2A1F0E",
        text: colors.warning,
        icon: "alert-circle-outline",
      };
    return {
      label: t("inStock"),
      bg: "#0E2A1C",
      text: colors.success,
      icon: "check-circle-outline",
    };
  };

  const filterOptions = [
    { key: "all" as const, label: t("all") },
    { key: "low" as const, label: t("lowStock") + (lowCount ? ` (${lowCount})` : "") },
    { key: "out" as const, label: t("outOfStock") + (outCount ? ` (${outCount})` : "") },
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
          {t("inventory")}
        </Text>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/inventory/add");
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
        {filterOptions.map((f) => (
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
              name="package-variant-closed"
              size={44}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t("noInventory")}
            </Text>
            <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
              {t("createFirst")}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const ss = getStockStatus(item);
          return (
            <TouchableOpacity
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor:
                    item.quantity === 0
                      ? colors.destructive + "44"
                      : item.quantity <= item.lowStockThreshold
                      ? colors.warning + "44"
                      : colors.border,
                },
              ]}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/inventory/add",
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
                    {item.name}
                  </Text>
                  <View style={styles.metaRow}>
                    {item.category ? (
                      <Text
                        style={[
                          styles.category,
                          {
                            color: colors.mutedForeground,
                            backgroundColor: colors.secondary,
                          },
                        ]}
                      >
                        {item.category}
                      </Text>
                    ) : null}
                    {item.price > 0 && (
                      <Text
                        style={[styles.price, { color: colors.mutedForeground }]}
                      >
                        ₹{item.price}/{item.unit}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={[styles.badge, { backgroundColor: ss.bg }]}>
                  <MaterialCommunityIcons
                    name={ss.icon as any}
                    size={11}
                    color={ss.text}
                    style={{ marginRight: 3 }}
                  />
                  <Text style={[styles.badgeText, { color: ss.text }]}>
                    {ss.label}
                  </Text>
                </View>
              </View>

              <View style={styles.stockRow}>
                <TouchableOpacity
                  style={[
                    styles.stockBtn,
                    { backgroundColor: colors.secondary },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    adjustStock(item.id, -1);
                  }}
                  disabled={item.quantity === 0}
                >
                  <MaterialCommunityIcons
                    name="minus"
                    size={16}
                    color={
                      item.quantity === 0
                        ? colors.mutedForeground
                        : colors.foreground
                    }
                  />
                </TouchableOpacity>
                <View style={styles.stockCenter}>
                  <Text style={[styles.stockQty, { color: colors.foreground }]}>
                    {item.quantity}
                  </Text>
                  <Text
                    style={[styles.stockUnit, { color: colors.mutedForeground }]}
                  >
                    {item.unit}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.stockBtn,
                    { backgroundColor: colors.accent },
                  ]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    adjustStock(item.id, 1);
                  }}
                >
                  <MaterialCommunityIcons
                    name="plus"
                    size={16}
                    color={colors.primary}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={{ marginLeft: 12 }}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={colors.mutedForeground}
                  />
                </TouchableOpacity>
              </View>

              {item.quantity <= item.lowStockThreshold && item.quantity > 0 && (
                <View style={styles.alertBar}>
                  <MaterialCommunityIcons
                    name="alert-outline"
                    size={12}
                    color={colors.warning}
                  />
                  <Text style={[styles.alertText, { color: colors.warning }]}>
                    {t("lowStockThreshold")}: {item.lowStockThreshold} {item.unit}
                  </Text>
                </View>
              )}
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
  filterLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 16, gap: 8 },
  card: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10 },
  cardTop: { flexDirection: "row", alignItems: "flex-start" },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  category: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  price: { fontSize: 12, fontFamily: "Inter_400Regular" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  stockRow: { flexDirection: "row", alignItems: "center" },
  stockBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  stockCenter: {
    flex: 1,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  stockQty: { fontSize: 22, fontFamily: "Inter_700Bold" },
  stockUnit: { fontSize: 13, fontFamily: "Inter_400Regular" },
  alertBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingTop: 4,
  },
  alertText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyHint: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
