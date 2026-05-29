import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { companyName, quotations, payments, inventory, notes } = useAppContext();

  const pendingPayments = payments.filter((p) => p.status !== "paid").length;
  const lowStockCount = inventory.filter(
    (i) => i.quantity <= i.lowStockThreshold
  ).length;

  const stats = [
    {
      label: t("totalQuotations"),
      value: quotations.length,
      icon: "file-document-outline" as const,
      color: colors.primary,
      bg: "#1C2B3A",
    },
    {
      label: t("pendingPayments"),
      value: pendingPayments,
      icon: "clock-outline" as const,
      color: colors.warning,
      bg: "#2A1F0E",
    },
    {
      label: t("lowStockItems"),
      value: lowStockCount,
      icon: "alert-circle-outline" as const,
      color: colors.destructive,
      bg: "#2A0E0E",
    },
    {
      label: t("todayNotes"),
      value: notes.length,
      icon: "note-outline" as const,
      color: "#8B6DD8",
      bg: "#1E1530",
    },
  ];

  const quickActions = [
    {
      label: t("newQuotation"),
      icon: "file-plus-outline" as const,
      route: "/quotation/new",
      color: colors.primary,
    },
    {
      label: t("addPayment"),
      icon: "cash-plus" as const,
      route: "/payment/new",
      color: colors.success,
    },
    {
      label: t("addItem"),
      icon: "package-variant-plus" as const,
      route: "/inventory/add",
      color: colors.warning,
    },
    {
      label: t("addNote"),
      icon: "note-plus-outline" as const,
      route: "/note/new",
      color: "#8B6DD8",
    },
  ];

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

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
          <Text style={[styles.headerLabel, { color: colors.mutedForeground }]}>
            {t("dashboard")}
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/settings")}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.companyName, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {companyName || t("yourCompanyName")}
            </Text>
            <Text
              style={[styles.tapHint, { color: colors.mutedForeground }]}
            >
              {t("tapToEdit")}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={() => router.push("/settings")}
          style={[styles.settingsBtn, { backgroundColor: colors.secondary }]}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={20}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad + 80 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          {stats.map((stat) => (
            <View
              key={stat.label}
              style={[
                styles.statCard,
                { backgroundColor: stat.bg, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.statIconWrap,
                  { backgroundColor: colors.muted },
                ]}
              >
                <MaterialCommunityIcons
                  name={stat.icon}
                  size={20}
                  color={stat.color}
                />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {stat.value}
              </Text>
              <Text
                style={[styles.statLabel, { color: colors.mutedForeground }]}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        <Text
          style={[styles.sectionTitle, { color: colors.mutedForeground }]}
        >
          {t("quickActions")}
        </Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.label}
              style={[
                styles.actionCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
              activeOpacity={0.75}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push(action.route as any);
              }}
            >
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: action.color + "22" },
                ]}
              >
                <MaterialCommunityIcons
                  name={action.icon}
                  size={26}
                  color={action.color}
                />
              </View>
              <Text
                style={[styles.actionLabel, { color: colors.foreground }]}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text
          style={[styles.sectionTitle, { color: colors.mutedForeground }]}
        >
          {t("recentActivity")}
        </Text>
        {quotations.length === 0 && payments.length === 0 ? (
          <View
            style={[
              styles.emptyRecent,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <MaterialCommunityIcons
              name="chart-timeline-variant"
              size={32}
              color={colors.mutedForeground}
            />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t("nothingRecent")}
            </Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {quotations.slice(0, 2).map((q) => (
              <TouchableOpacity
                key={q.id}
                style={[
                  styles.recentCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: "/quotation/new",
                    params: { id: q.id },
                  })
                }
              >
                <MaterialCommunityIcons
                  name="file-document-outline"
                  size={18}
                  color={colors.primary}
                />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text
                    style={[
                      styles.recentTitle,
                      { color: colors.foreground },
                    ]}
                    numberOfLines={1}
                  >
                    {q.customerName || t("customer")} — #{q.quotationNumber}
                  </Text>
                  <Text
                    style={[
                      styles.recentSub,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {q.date}
                  </Text>
                </View>
                <StatusBadge status={q.status} colors={colors} t={t} />
              </TouchableOpacity>
            ))}
            {payments.slice(0, 2).map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.recentCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.8}
                onPress={() =>
                  router.push({
                    pathname: "/payment/new",
                    params: { id: p.id },
                  })
                }
              >
                <MaterialCommunityIcons
                  name="cash-multiple"
                  size={18}
                  color={colors.success}
                />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text
                    style={[
                      styles.recentTitle,
                      { color: colors.foreground },
                    ]}
                    numberOfLines={1}
                  >
                    {p.customerName}
                  </Text>
                  <Text
                    style={[
                      styles.recentSub,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    ₹{p.totalAmount.toLocaleString()}
                  </Text>
                </View>
                <PaymentBadge status={p.status} colors={colors} t={t} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StatusBadge({
  status,
  colors,
  t,
}: {
  status: string;
  colors: ReturnType<typeof useColors>;
  t: (k: any) => string;
}) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    draft: { bg: colors.secondary, text: colors.mutedForeground, label: t("draft") },
    sent: { bg: "#1C2B3A", text: colors.primary, label: t("sent") },
    accepted: { bg: "#0E2A1C", text: colors.success, label: t("accepted") },
    rejected: { bg: "#2A0E0E", text: colors.destructive, label: t("rejected") },
  };
  const c = config[status] ?? config.draft;
  return (
    <View style={[badgeStyles.badge, { backgroundColor: c.bg }]}>
      <Text style={[badgeStyles.text, { color: c.text }]}>{c.label}</Text>
    </View>
  );
}

function PaymentBadge({
  status,
  colors,
  t,
}: {
  status: string;
  colors: ReturnType<typeof useColors>;
  t: (k: any) => string;
}) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    paid: { bg: "#0E2A1C", text: colors.success, label: t("paid") },
    pending: { bg: "#2A1F0E", text: colors.warning, label: t("pending") },
    partial: { bg: "#1C2B3A", text: colors.primary, label: t("partial") },
  };
  const c = config[status] ?? config.pending;
  return (
    <View style={[badgeStyles.badge, { backgroundColor: c.bg }]}>
      <Text style={[badgeStyles.text, { color: c.text }]}>{c.label}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  text: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  companyName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  tapHint: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  content: { paddingHorizontal: 16, paddingTop: 20 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    width: "48%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 28,
  },
  actionCard: {
    width: "48%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  emptyRecent: {
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  recentList: { gap: 8 },
  recentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  recentTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  recentSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});
