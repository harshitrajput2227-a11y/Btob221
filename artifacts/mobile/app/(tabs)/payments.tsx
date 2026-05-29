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

import { Payment, useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

type FilterType = "all" | "pending" | "partial" | "paid";

export default function PaymentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { payments, deletePayment, updatePayment } = useAppContext();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = payments.filter((p) => {
    const matchSearch =
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.businessName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || p.status === filter;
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
          deletePayment(id);
        },
      },
    ]);
  };

  const handleMarkPaid = (item: Payment) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updatePayment(item.id, {
      paidAmount: item.totalAmount,
      status: "paid",
    });
  };

  const statusConfig = (status: string) => {
    if (status === "paid")
      return { bg: "#0E2A1C", text: colors.success, label: t("paid") };
    if (status === "partial")
      return { bg: "#1C2B3A", text: colors.primary, label: t("partial") };
    return { bg: "#2A1F0E", text: colors.warning, label: t("pending") };
  };

  const filters: Array<{ key: FilterType; label: string }> = [
    { key: "all", label: t("all") },
    { key: "pending", label: t("pending") },
    { key: "partial", label: t("partial") },
    { key: "paid", label: t("paid") },
  ];

  const totalPending = payments
    .filter((p) => p.status !== "paid")
    .reduce((sum, p) => sum + (p.totalAmount - p.paidAmount), 0);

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
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t("payments")}
          </Text>
          {totalPending > 0 && (
            <Text
              style={[styles.pendingTotal, { color: colors.warning }]}
            >
              ₹{totalPending.toLocaleString("en-IN", { maximumFractionDigits: 0 })} {t("pending")}
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/payment/new");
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
              name="cash-multiple"
              size={44}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t("noPayments")}
            </Text>
            <Text style={[styles.emptyHint, { color: colors.mutedForeground }]}>
              {t("createFirst")}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const sc = statusConfig(item.status);
          const progress =
            item.totalAmount > 0 ? item.paidAmount / item.totalAmount : 0;
          return (
            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/payment/new",
                  params: { id: item.id },
                })
              }
            >
              <View style={styles.cardRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.cardTitle, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {item.customerName}
                  </Text>
                  {item.businessName ? (
                    <Text
                      style={[
                        styles.cardSub,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {item.businessName}
                    </Text>
                  ) : null}
                </View>
                <View style={[styles.badge, { backgroundColor: sc.bg }]}>
                  <Text style={[styles.badgeText, { color: sc.text }]}>
                    {sc.label}
                  </Text>
                </View>
              </View>

              <View style={styles.amountRow}>
                <Text style={[styles.amount, { color: colors.foreground }]}>
                  ₹{item.totalAmount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </Text>
                {item.status === "partial" && (
                  <Text
                    style={[styles.paidNote, { color: colors.mutedForeground }]}
                  >
                    ₹{item.paidAmount.toLocaleString("en-IN", { maximumFractionDigits: 0 })} paid
                  </Text>
                )}
              </View>

              {item.status !== "paid" && (
                <View
                  style={[
                    styles.progressBg,
                    { backgroundColor: colors.muted },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: colors.primary,
                        width: `${Math.round(progress * 100)}%`,
                      },
                    ]}
                  />
                </View>
              )}

              <View style={styles.cardFooter}>
                <View style={styles.dueDateRow}>
                  <MaterialCommunityIcons
                    name="calendar-outline"
                    size={13}
                    color={colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.dueDate,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {item.dueDate}
                  </Text>
                  {item.reminderEnabled && (
                    <MaterialCommunityIcons
                      name="bell-outline"
                      size={13}
                      color={colors.primary}
                    />
                  )}
                </View>
                <View style={styles.cardActions}>
                  {item.status !== "paid" && (
                    <TouchableOpacity
                      style={[
                        styles.markPaidBtn,
                        { backgroundColor: colors.success + "22" },
                      ]}
                      onPress={() => handleMarkPaid(item)}
                    >
                      <MaterialCommunityIcons
                        name="check"
                        size={13}
                        color={colors.success}
                      />
                      <Text
                        style={[styles.markPaidText, { color: colors.success }]}
                      >
                        {t("markAsPaid")}
                      </Text>
                    </TouchableOpacity>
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
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  pendingTotal: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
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
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 6,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  filterLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  list: { paddingHorizontal: 16, gap: 8 },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  cardRow: { flexDirection: "row", alignItems: "flex-start" },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  amountRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  amount: { fontSize: 20, fontFamily: "Inter_700Bold" },
  paidNote: { fontSize: 12, fontFamily: "Inter_400Regular" },
  progressBg: { height: 4, borderRadius: 2, overflow: "hidden" },
  progressFill: { height: 4, borderRadius: 2 },
  cardFooter: { flexDirection: "row", alignItems: "center" },
  dueDateRow: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  dueDate: { fontSize: 12, fontFamily: "Inter_400Regular" },
  cardActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  markPaidBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  markPaidText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyHint: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
