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
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { InventoryItem, useAppContext, useTranslation } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function AddInventoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const { inventory, addInventoryItem, updateInventoryItem } = useAppContext();

  const existing = params.id
    ? inventory.find((i) => i.id === params.id)
    : null;

  const [name, setName] = useState(existing?.name ?? "");
  const [quantity, setQuantity] = useState(
    existing ? existing.quantity.toString() : "0"
  );
  const [unit, setUnit] = useState(existing?.unit ?? "pcs");
  const [lowStockThreshold, setLowStockThreshold] = useState(
    existing ? existing.lowStockThreshold.toString() : "5"
  );
  const [price, setPrice] = useState(
    existing && existing.price > 0 ? existing.price.toString() : ""
  );
  const [category, setCategory] = useState(existing?.category ?? "");

  const qty = parseInt(quantity) || 0;
  const threshold = parseInt(lowStockThreshold) || 5;
  const priceVal = parseFloat(price) || 0;

  const isLow = qty > 0 && qty <= threshold;
  const isOut = qty === 0;

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("", t("required"));
      return;
    }

    const data: Omit<InventoryItem, "id"> = {
      name: name.trim(),
      quantity: qty,
      unit: unit.trim() || "pcs",
      lowStockThreshold: threshold,
      price: priceVal,
      category: category.trim(),
    };

    if (existing) {
      updateInventoryItem(existing.id, data);
    } else {
      addInventoryItem(data);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const UNIT_PRESETS = ["pcs", "kg", "g", "m", "cm", "L", "mL", "box", "set"];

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
          {existing ? t("edit") : t("addItem")}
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
          {(isLow || isOut) && (
            <View
              style={[
                styles.alertBanner,
                {
                  backgroundColor: isOut ? "#2A0E0E" : "#2A1F0E",
                  borderColor: isOut ? colors.destructive + "44" : colors.warning + "44",
                },
              ]}
            >
              <MaterialCommunityIcons
                name={isOut ? "close-circle-outline" : "alert-circle-outline"}
                size={16}
                color={isOut ? colors.destructive : colors.warning}
              />
              <Text
                style={[
                  styles.alertText,
                  { color: isOut ? colors.destructive : colors.warning },
                ]}
              >
                {isOut ? t("outOfStock") : t("lowStock")}
              </Text>
            </View>
          )}

          <Card colors={colors}>
            <FieldRow label={t("itemName") + " *"} colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                value={name}
                onChangeText={setName}
                placeholder={t("enterProductName")}
                placeholderTextColor={colors.mutedForeground}
              />
            </FieldRow>
            <FieldRow label={t("category")} colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                value={category}
                onChangeText={setCategory}
                placeholder={t("enterCategory")}
                placeholderTextColor={colors.mutedForeground}
              />
            </FieldRow>
          </Card>

          <Card colors={colors}>
            <FieldRow label={t("stockQuantity")} colors={colors}>
              <View style={styles.qtyRow}>
                <TouchableOpacity
                  style={[styles.qtyBtn, { backgroundColor: colors.secondary }]}
                  onPress={() => setQuantity(String(Math.max(0, qty - 1)))}
                >
                  <MaterialCommunityIcons
                    name="minus"
                    size={18}
                    color={colors.foreground}
                  />
                </TouchableOpacity>
                <TextInput
                  style={[
                    styles.qtyInput,
                    {
                      color: colors.foreground,
                      borderColor: colors.border,
                      backgroundColor: colors.input,
                    },
                  ]}
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="numeric"
                  textAlign="center"
                />
                <TouchableOpacity
                  style={[styles.qtyBtn, { backgroundColor: colors.accent }]}
                  onPress={() => setQuantity(String(qty + 1))}
                >
                  <MaterialCommunityIcons
                    name="plus"
                    size={18}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            </FieldRow>

            <FieldRow label={t("unit")} colors={colors}>
              <View style={styles.unitRow}>
                {UNIT_PRESETS.map((u) => (
                  <TouchableOpacity
                    key={u}
                    onPress={() => setUnit(u)}
                    style={[
                      styles.unitChip,
                      {
                        backgroundColor:
                          unit === u ? colors.primary : colors.secondary,
                        borderColor:
                          unit === u ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.unitChipText,
                        {
                          color:
                            unit === u
                              ? colors.primaryForeground
                              : colors.mutedForeground,
                        },
                      ]}
                    >
                      {u}
                    </Text>
                  </TouchableOpacity>
                ))}
                <TextInput
                  style={[
                    styles.unitCustomInput,
                    {
                      color: colors.foreground,
                      borderColor: colors.border,
                      backgroundColor: colors.input,
                    },
                  ]}
                  value={UNIT_PRESETS.includes(unit) ? "" : unit}
                  onChangeText={(v) => v && setUnit(v)}
                  placeholder={t("enterUnit")}
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            </FieldRow>
          </Card>

          <Card colors={colors}>
            <FieldRow label={t("price")} colors={colors}>
              <View style={styles.prefixRow}>
                <Text style={[styles.prefix, { color: colors.mutedForeground }]}>₹</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      flex: 1,
                      color: colors.foreground,
                      borderColor: colors.border,
                      backgroundColor: colors.input,
                    },
                  ]}
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="numeric"
                  placeholder="0.00"
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            </FieldRow>

            <FieldRow label={t("lowStockThreshold")} colors={colors}>
              <View style={styles.prefixRow}>
                <TextInput
                  style={[
                    styles.input,
                    {
                      flex: 1,
                      color: colors.foreground,
                      borderColor: colors.border,
                      backgroundColor: colors.input,
                    },
                  ]}
                  value={lowStockThreshold}
                  onChangeText={setLowStockThreshold}
                  keyboardType="numeric"
                  placeholder="5"
                  placeholderTextColor={colors.mutedForeground}
                />
                <Text
                  style={[styles.unitLabel, { color: colors.mutedForeground }]}
                >
                  {unit}
                </Text>
              </View>
              <Text
                style={[styles.hint, { color: colors.mutedForeground }]}
              >
                Alert when stock falls to or below this amount
              </Text>
            </FieldRow>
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
        cardStyles.wrap,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {children}
    </View>
  );
}

function FieldRow({
  label,
  children,
  colors,
}: {
  label: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={cardStyles.field}>
      <Text style={[cardStyles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      {children}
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
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  alertText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  qtyBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  unitRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  unitChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
  },
  unitChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  unitCustomInput: {
    borderWidth: 1,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    width: 80,
  },
  prefixRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  prefix: { fontSize: 18, fontFamily: "Inter_700Bold" },
  unitLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  hint: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
});

const cardStyles = StyleSheet.create({
  wrap: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 14,
  },
  field: { gap: 6 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
