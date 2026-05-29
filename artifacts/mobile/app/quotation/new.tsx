import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Print from "expo-print";
import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Quotation,
  QuotationItem,
  useAppContext,
  useTranslation,
} from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const GST_RATES = [0, 5, 12, 18, 28];
const STATUS_OPTIONS: Quotation["status"][] = [
  "draft",
  "sent",
  "accepted",
  "rejected",
];

export default function NewQuotationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const { companyName, quotations, addQuotation, updateQuotation } =
    useAppContext();

  const existing = params.id
    ? quotations.find((q) => q.id === params.id)
    : null;

  const today = new Date();
  const todayStr = `${String(today.getDate()).padStart(2, "0")}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${today.getFullYear()}`;
  const futureDate = new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000);
  const futureStr = `${String(futureDate.getDate()).padStart(2, "0")}-${String(
    futureDate.getMonth() + 1
  ).padStart(2, "0")}-${futureDate.getFullYear()}`;

  const [co, setCo] = useState(existing?.companyName ?? companyName);
  const [customerName, setCustomerName] = useState(
    existing?.customerName ?? ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    existing?.customerPhone ?? ""
  );
  const [customerAddress, setCustomerAddress] = useState(
    existing?.customerAddress ?? ""
  );
  const [date, setDate] = useState(existing?.date ?? todayStr);
  const [validUntil, setValidUntil] = useState(
    existing?.validUntil ?? futureStr
  );
  const [status, setStatus] = useState<Quotation["status"]>(
    existing?.status ?? "draft"
  );
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [items, setItems] = useState<QuotationItem[]>(
    existing?.items ?? [
      {
        id: genId(),
        productName: "",
        quantity: 1,
        unit: "pcs",
        unitPrice: 0,
        gstRate: 18,
      },
    ]
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing && companyName) setCo(companyName);
  }, [companyName, existing]);

  const qNum =
    existing?.quotationNumber ??
    `QUO-${String(quotations.length + 1).padStart(4, "0")}`;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: genId(),
        productName: "",
        quantity: 1,
        unit: "pcs",
        unitPrice: 0,
        gstRate: 18,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateItem = (id: string, field: keyof QuotationItem, value: string | number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: value } : i))
    );
  };

  const subtotal = items.reduce(
    (s, i) => s + i.quantity * i.unitPrice,
    0
  );
  const gstAmount = items.reduce(
    (s, i) => s + i.quantity * i.unitPrice * (i.gstRate / 100),
    0
  );
  const total = subtotal + gstAmount;

  const handleSave = () => {
    if (!customerName.trim()) {
      Alert.alert("", t("required"));
      return;
    }
    setSaving(true);
    const data = {
      quotationNumber: qNum,
      companyName: co,
      customerName,
      customerPhone,
      customerAddress,
      items,
      date,
      validUntil,
      status,
      notes,
    };
    if (existing) {
      updateQuotation(existing.id, data);
    } else {
      addQuotation(data);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    router.back();
  };

  const generateHTML = () => `
    <html><head><style>
      body{font-family:Arial,sans-serif;padding:32px;color:#222;max-width:800px;margin:0 auto}
      h1{color:#4B7FA5;font-size:26px;margin:0}
      h3{color:#4B7FA5;margin-bottom:4px}
      .header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #4B7FA5;padding-bottom:16px;margin-bottom:24px}
      table{width:100%;border-collapse:collapse;margin:20px 0}
      th{background:#4B7FA5;color:#fff;padding:10px 8px;text-align:left;font-size:13px}
      td{padding:8px;border-bottom:1px solid #e5e5e5;font-size:13px}
      tr:nth-child(even) td{background:#f5f8fb}
      .summary{text-align:right;margin-top:16px}
      .summary p{margin:4px 0;font-size:14px}
      .total-line{font-size:18px;font-weight:bold;color:#4B7FA5;border-top:2px solid #4B7FA5;padding-top:8px;margin-top:8px}
    </style></head><body>
      <div class="header">
        <div><h1>${co || "Company"}</h1><p style="color:#666;margin:4px 0">Quotation #${qNum}</p></div>
        <div style="text-align:right"><p style="margin:2px 0;font-size:13px"><b>Date:</b> ${date}</p><p style="margin:2px 0;font-size:13px"><b>Valid Until:</b> ${validUntil}</p></div>
      </div>
      <div style="margin-bottom:20px">
        <h3>Bill To:</h3>
        <p style="margin:2px 0">${customerName}</p>
        ${customerPhone ? `<p style="margin:2px 0;color:#666">${customerPhone}</p>` : ""}
        ${customerAddress ? `<p style="margin:2px 0;color:#666">${customerAddress}</p>` : ""}
      </div>
      <table>
        <tr><th>#</th><th>Product</th><th>Qty</th><th>Unit</th><th>Rate (₹)</th><th>GST%</th><th>Amount (₹)</th></tr>
        ${items.map((item, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${item.productName}</td>
            <td>${item.quantity}</td>
            <td>${item.unit}</td>
            <td>${item.unitPrice.toFixed(2)}</td>
            <td>${item.gstRate}%</td>
            <td>${(item.quantity * item.unitPrice * (1 + item.gstRate / 100)).toFixed(2)}</td>
          </tr>`).join("")}
      </table>
      <div class="summary">
        <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
        <p>GST: ₹${gstAmount.toFixed(2)}</p>
        <p class="total-line">TOTAL: ₹${total.toFixed(2)}</p>
      </div>
      ${notes ? `<div style="margin-top:24px;padding:12px;background:#f5f5f5;border-radius:8px"><b>Notes:</b><p style="margin:4px 0;color:#555">${notes}</p></div>` : ""}
    </body></html>`;

  const handleExportPDF = async () => {
    try {
      const { uri } = await Print.printToFileAsync({ html: generateHTML() });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "application/pdf" });
      } else {
        Alert.alert("", "Sharing not available on this device");
      }
    } catch {
      Alert.alert("Error", "Could not generate PDF");
    }
  };

  const handleWhatsApp = () => {
    const text = `*Quotation #${qNum}*\nFrom: ${co}\nTo: ${customerName}\nDate: ${date}\n\nItems:\n${items
      .map(
        (i) =>
          `• ${i.productName} x${i.quantity} ${i.unit} @ ₹${i.unitPrice} (GST ${i.gstRate}%)`
      )
      .join("\n")}\n\n*Total: ₹${total.toFixed(2)}*`;
    Linking.openURL(`whatsapp://send?text=${encodeURIComponent(text)}`).catch(
      () => Alert.alert("", "WhatsApp not installed")
    );
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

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
          {existing ? t("edit") : t("newQuotation")} #{qNum}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[
            styles.saveBtn,
            { backgroundColor: saving ? colors.muted : colors.primary },
          ]}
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
            { paddingBottom: bottomPad + 30 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Section title="Company & Status" colors={colors}>
            <Field label={t("companyName")} colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                value={co}
                onChangeText={setCo}
                placeholder={t("yourCompanyName")}
                placeholderTextColor={colors.mutedForeground}
              />
            </Field>
            <Field label={t("statusLabel")} colors={colors}>
              <View style={styles.statusRow}>
                {STATUS_OPTIONS.map((s) => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setStatus(s)}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor:
                          status === s ? colors.primary : colors.secondary,
                        borderColor:
                          status === s ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        {
                          color:
                            status === s
                              ? colors.primaryForeground
                              : colors.mutedForeground,
                        },
                      ]}
                    >
                      {t(s as any)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>
          </Section>

          <Section title={t("customer")} colors={colors}>
            <Field label={t("customerName") + " *"} colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                value={customerName}
                onChangeText={setCustomerName}
                placeholder={t("enterName")}
                placeholderTextColor={colors.mutedForeground}
              />
            </Field>
            <Field label={t("customerPhone")} colors={colors}>
              <TextInput
                style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                value={customerPhone}
                onChangeText={setCustomerPhone}
                placeholder={t("enterPhone")}
                placeholderTextColor={colors.mutedForeground}
                keyboardType="phone-pad"
              />
            </Field>
            <Field label={t("customerAddress")} colors={colors}>
              <TextInput
                style={[styles.input, styles.multiInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                value={customerAddress}
                onChangeText={setCustomerAddress}
                placeholder={t("enterAddress")}
                placeholderTextColor={colors.mutedForeground}
                multiline
                numberOfLines={2}
              />
            </Field>
          </Section>

          <Section title="Date" colors={colors}>
            <View style={styles.dateRow}>
              <View style={{ flex: 1 }}>
                <Field label={t("date")} colors={colors}>
                  <TextInput
                    style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                    value={date}
                    onChangeText={setDate}
                    placeholder="DD-MM-YYYY"
                    placeholderTextColor={colors.mutedForeground}
                  />
                </Field>
              </View>
              <View style={{ width: 12 }} />
              <View style={{ flex: 1 }}>
                <Field label={t("validUntil")} colors={colors}>
                  <TextInput
                    style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
                    value={validUntil}
                    onChangeText={setValidUntil}
                    placeholder="DD-MM-YYYY"
                    placeholderTextColor={colors.mutedForeground}
                  />
                </Field>
              </View>
            </View>
          </Section>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              {t("products").toUpperCase()}
            </Text>
            <TouchableOpacity
              onPress={addItem}
              style={[
                styles.addItemBtn,
                { backgroundColor: colors.primary + "22" },
              ]}
            >
              <MaterialCommunityIcons
                name="plus"
                size={14}
                color={colors.primary}
              />
              <Text style={[styles.addItemText, { color: colors.primary }]}>
                {t("addProduct")}
              </Text>
            </TouchableOpacity>
          </View>

          {items.map((item, index) => (
            <ProductRow
              key={item.id}
              item={item}
              index={index}
              colors={colors}
              t={t}
              onUpdate={updateItem}
              onRemove={removeItem}
              canRemove={items.length > 1}
            />
          ))}

          <View
            style={[
              styles.summaryBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <SummaryRow label={t("subtotal")} value={`₹${subtotal.toFixed(2)}`} colors={colors} />
            <SummaryRow label={t("gstAmount")} value={`₹${gstAmount.toFixed(2)}`} colors={colors} />
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <SummaryRow
              label={t("total")}
              value={`₹${total.toFixed(2)}`}
              colors={colors}
              highlight
            />
          </View>

          <Field label={t("notesField")} colors={colors}>
            <TextInput
              style={[styles.input, styles.multiInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
              value={notes}
              onChangeText={setNotes}
              placeholder={t("enterNotes")}
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={3}
            />
          </Field>

          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={handleExportPDF}
              style={[
                styles.actionBtn,
                { backgroundColor: colors.secondary, borderColor: colors.border },
              ]}
            >
              <MaterialCommunityIcons
                name="file-pdf-box"
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.actionBtnText, { color: colors.foreground }]}>
                {t("exportPDF")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleWhatsApp}
              style={[
                styles.actionBtn,
                { backgroundColor: "#0E2A18", borderColor: "#1A4A2A" },
              ]}
            >
              <MaterialCommunityIcons
                name="whatsapp"
                size={18}
                color="#25D366"
              />
              <Text style={[styles.actionBtnText, { color: "#25D366" }]}>
                {t("whatsappShare")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function ProductRow({
  item,
  index,
  colors,
  t,
  onUpdate,
  onRemove,
  canRemove,
}: {
  item: QuotationItem;
  index: number;
  colors: ReturnType<typeof useColors>;
  t: (k: any) => string;
  onUpdate: (id: string, field: keyof QuotationItem, value: string | number) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}) {
  const lineTotal =
    item.quantity * item.unitPrice * (1 + item.gstRate / 100);

  return (
    <View
      style={[
        prodStyles.wrap,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={prodStyles.topRow}>
        <Text style={[prodStyles.index, { color: colors.mutedForeground }]}>
          #{index + 1}
        </Text>
        {canRemove && (
          <TouchableOpacity onPress={() => onRemove(item.id)}>
            <MaterialCommunityIcons
              name="close"
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        )}
      </View>
      <TextInput
        style={[prodStyles.nameInput, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
        value={item.productName}
        onChangeText={(v) => onUpdate(item.id, "productName", v)}
        placeholder={t("enterProductName")}
        placeholderTextColor={colors.mutedForeground}
      />
      <View style={prodStyles.row}>
        <View style={{ flex: 1 }}>
          <Text style={[prodStyles.label, { color: colors.mutedForeground }]}>{t("quantity")}</Text>
          <TextInput
            style={[prodStyles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
            value={item.quantity.toString()}
            onChangeText={(v) => onUpdate(item.id, "quantity", parseFloat(v) || 0)}
            keyboardType="numeric"
            placeholder="1"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
        <View style={{ width: 8 }} />
        <View style={{ flex: 1 }}>
          <Text style={[prodStyles.label, { color: colors.mutedForeground }]}>{t("unit")}</Text>
          <TextInput
            style={[prodStyles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
            value={item.unit}
            onChangeText={(v) => onUpdate(item.id, "unit", v)}
            placeholder={t("enterUnit")}
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
        <View style={{ width: 8 }} />
        <View style={{ flex: 2 }}>
          <Text style={[prodStyles.label, { color: colors.mutedForeground }]}>{t("unitPrice")}</Text>
          <TextInput
            style={[prodStyles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.input }]}
            value={item.unitPrice > 0 ? item.unitPrice.toString() : ""}
            onChangeText={(v) => onUpdate(item.id, "unitPrice", parseFloat(v) || 0)}
            keyboardType="numeric"
            placeholder="0.00"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
      </View>
      <View style={prodStyles.row}>
        <View style={{ flex: 1 }}>
          <Text style={[prodStyles.label, { color: colors.mutedForeground }]}>{t("gstRate")}</Text>
          <View style={prodStyles.gstRow}>
            {[0, 5, 12, 18, 28].map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => onUpdate(item.id, "gstRate", r)}
                style={[
                  prodStyles.gstChip,
                  {
                    backgroundColor:
                      item.gstRate === r ? colors.primary : colors.secondary,
                    borderColor:
                      item.gstRate === r ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    prodStyles.gstChipText,
                    {
                      color:
                        item.gstRate === r
                          ? colors.primaryForeground
                          : colors.mutedForeground,
                    },
                  ]}
                >
                  {r}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
      <View style={[prodStyles.totalRow, { borderTopColor: colors.border }]}>
        <Text style={[prodStyles.totalLabel, { color: colors.mutedForeground }]}>
          Line Total:
        </Text>
        <Text style={[prodStyles.totalValue, { color: colors.primary }]}>
          ₹{lineTotal.toFixed(2)}
        </Text>
      </View>
    </View>
  );
}

function Section({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={sectionStyles.wrap}>
      <Text style={[sectionStyles.title, { color: colors.mutedForeground }]}>
        {title.toUpperCase()}
      </Text>
      <View
        style={[
          sectionStyles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function Field({
  label,
  children,
  colors,
}: {
  label: string;
  children: React.ReactNode;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={fieldStyles.wrap}>
      <Text style={[fieldStyles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      {children}
    </View>
  );
}

function SummaryRow({
  label,
  value,
  colors,
  highlight,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
  highlight?: boolean;
}) {
  return (
    <View style={sumStyles.row}>
      <Text
        style={[
          sumStyles.label,
          { color: highlight ? colors.foreground : colors.mutedForeground },
          highlight && { fontFamily: "Inter_700Bold", fontSize: 16 },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          sumStyles.value,
          { color: highlight ? colors.primary : colors.foreground },
          highlight && { fontFamily: "Inter_700Bold", fontSize: 18 },
        ]}
      >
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
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
  },
  saveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 4 },
  dateRow: { flexDirection: "row" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  multiInput: { minHeight: 60, textAlignVertical: "top" },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 8,
  },
  sectionLabel: {
    flex: 1,
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
  },
  addItemBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    gap: 4,
  },
  addItemText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  summaryBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginTop: 12,
    marginBottom: 12,
    gap: 8,
  },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 4 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 16 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});

const prodStyles = StyleSheet.create({
  wrap: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  index: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  nameInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  row: { flexDirection: "row", alignItems: "flex-end" },
  label: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  gstRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  gstChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  gstChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  totalLabel: { fontSize: 12, fontFamily: "Inter_500Medium" },
  totalValue: { fontSize: 15, fontFamily: "Inter_700Bold" },
});

const sectionStyles = StyleSheet.create({
  wrap: { marginTop: 12 },
  title: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
});

const fieldStyles = StyleSheet.create({
  wrap: { gap: 5 },
  label: { fontSize: 12, fontFamily: "Inter_500Medium" },
});

const sumStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { fontSize: 14, fontFamily: "Inter_500Medium" },
  value: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
