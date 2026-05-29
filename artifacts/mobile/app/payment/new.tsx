import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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

import { Payment, useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function calcStatus(total: number, paid: number): Payment["status"] {
  if (paid <= 0) return "pending";
  if (paid >= total) return "paid";
  return "partial";
}

export default function NewPaymentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const { payments, addPayment, updatePayment } = useAppContext();

  const existing = params.id
    ? payments.find((p) => p.id === params.id)
    : null;

  const today = new Date();
  const todayStr = `${String(today.getDate()).padStart(2, "0")}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${today.getFullYear()}`;

  const [businessName, setBusinessName] = useState(existing?.businessName ?? "");
  const [customerName, setCustomerName] = useState(existing?.customerName ?? "");
  const [totalAmount, setTotalAmount] = useState(
    existing ? existing.totalAmount.toString() : ""
  );
  const [paidAmount, setPaidAmount] = useState(
    existing ? existing.paidAmount.toString() : "0"
  );
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? todayStr);
  const [reminder, setReminder] = useState(existing?.reminderEnabled ?? false);
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const total = parseFloat(totalAmount) || 0;
  const paid = parseFloat(paidAmount) || 0;
  const status = calcStatus(total, paid);
  const outstanding = Math.max(0, total - paid);

  const handleSave = () => {
    if (!customerName.trim()) {
      Alert.alert("", t("required"));
      return;
    }
    if (!totalAmount || total <= 0) {
      Alert.alert("", t("required"));
      return;
    }

    const data: Omit<Payment, "id" | "createdAt"> = {
      businessName,
      customerName,
      totalAmount: total,
      paidAmount: paid,
      dueDate,
      status,
      reminderEnabled: reminder,
      notes,
    };

    if (existing) {
      updatePayment(existing.id, data);
    } else {
      addPayment(data);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const statusConfig = {
    paid: { bg: "#0E2A1C", text: colors.success, label: t("paid") },
    pending: { bg: "#2A1F0E", text: colors.warning, label: t("pending") },
    partial: { bg: "#1C2B3A", text: colors.primary, label: t("partial") },
  };
  const sc = statusConfig[status];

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
          {existing ? t("edit") : t("addPayment")}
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
          <View
            style={[
              styles.statusCard,
              { backgroundColor: sc.bg, borderColor: sc.text + "44" },
            ]}
          >
            <View style={[styles.statusDot, { backgroundColor: sc.text }]} />
            <Text style={[styles.statusText, { color: sc.text }]}>
              {sc.label}
            </Text>
            {outstanding > 0 && (
              <Text style={[styles.outstandingText, { color: colors.mutedForeground }]}>
                ₹{outstanding.toLocaleString("en-IN", { maximumFractionDigits: 0 })} outstanding
              </Text>
            )}
          </View>

          <SectionCard colors={colors}>
            <InputField
              label={t("customerName") + " *"}
              value={customerName}
              onChange={setCustomerName}
              placeholder={t("enterName")}
              colors={colors}
            />
            <InputField
              label={t("businessName")}
              value={businessName}
              onChange={setBusinessName}
              placeholder={t("enterName")}
              colors={colors}
            />
          </SectionCard>

          <SectionCard colors={colors}>
            <InputField
              label={t("totalAmount")}
              value={totalAmount}
              onChange={setTotalAmount}
              placeholder="0"
              colors={colors}
              keyboardType="numeric"
              prefix="₹"
            />
            <InputField
              label={t("paidAmount")}
              value={paidAmount}
              onChange={setPaidAmount}
              placeholder="0"
              colors={colors}
              keyboardType="numeric"
              prefix="₹"
            />
            {total > 0 && (
              <View style={[styles.progressWrap]}>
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
                        width: `${Math.min(100, Math.round((paid / total) * 100))}%`,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.progressLabel,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {Math.min(100, Math.round((paid / total) * 100))}% paid
                </Text>
              </View>
            )}
          </SectionCard>

          <SectionCard colors={colors}>
            <InputField
              label={t("dueDate")}
              value={dueDate}
              onChange={setDueDate}
              placeholder="DD-MM-YYYY"
              colors={colors}
            />
            <View style={styles.switchRow}>
              <View>
                <Text
                  style={[styles.switchLabel, { color: colors.foreground }]}
                >
                  {t("enableReminder")}
                </Text>
                <Text
                  style={[
                    styles.switchSub,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {t("reminder")}
                </Text>
              </View>
              <Switch
                value={reminder}
                onValueChange={setReminder}
                trackColor={{
                  false: colors.secondary,
                  true: colors.primary + "66",
                }}
                thumbColor={reminder ? colors.primary : colors.mutedForeground}
              />
            </View>
          </SectionCard>

          <SectionCard colors={colors}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>
              {t("notesField")}
            </Text>
            <TextInput
              style={[
                styles.notesInput,
                {
                  color: colors.foreground,
                  borderColor: colors.border,
                  backgroundColor: colors.input,
                },
              ]}
              value={notes}
              onChangeText={setNotes}
              placeholder={t("enterNotes")}
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
            />
          </SectionCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function SectionCard({
  children,
  colors,
}: {
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        scStyles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {children}
    </View>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  colors,
  keyboardType,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  colors: ReturnType<typeof useColors>;
  keyboardType?: "default" | "numeric" | "phone-pad";
  prefix?: string;
}) {
  return (
    <View style={scStyles.field}>
      <Text style={[scStyles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <View style={scStyles.inputWrap}>
        {prefix && (
          <Text style={[scStyles.prefix, { color: colors.mutedForeground }]}>
            {prefix}
          </Text>
        )}
        <TextInput
          style={[
            scStyles.input,
            {
              color: colors.foreground,
              borderColor: colors.border,
              backgroundColor: colors.input,
              flex: 1,
            },
          ]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          keyboardType={keyboardType ?? "default"}
        />
      </View>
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
  headerTitle: { flex: 1, fontSize: 18, fontFamily: "Inter_700Bold" },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
  },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 10 },
  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 14, fontFamily: "Inter_700Bold", flex: 1 },
  outstandingText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  progressWrap: { gap: 6 },
  progressBg: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },
  progressLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
  },
  switchLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  switchSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 6 },
  notesInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 70,
    textAlignVertical: "top",
  },
});

const scStyles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  field: { gap: 5 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
  inputWrap: { flexDirection: "row", alignItems: "center" },
  prefix: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginRight: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
});
