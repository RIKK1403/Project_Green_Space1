import React from "react";
import { Image, Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { C, R, STATUS_COLOR, shadow } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { CATEGORIES, formatDate, useReports } from "@/contexts/ReportsContext";
import { Button, EmptyState, IconName, ScreenHeader, StatusBadge } from "@/components/ui-kit";
import { confirmDialog } from "@/lib/dialog";

export default function ReportDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, language } = useLanguage();
  const { getReport, deleteReport } = useReports();
  const report = getReport(String(id));

  if (!report) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <ScreenHeader title={t("reportDetail")} />
        <EmptyState icon="search-off" title={t("noReports")} />
      </View>
    );
  }

  const cat = CATEGORIES.find((c) => c.key === report.category);
  const loc = report.location;

  const openMaps = () => {
    if (!loc) return;
    const q = `${loc.latitude},${loc.longitude}`;
    const url = Platform.select({
      ios: `http://maps.apple.com/?ll=${q}&q=${q}`,
      default: `https://www.google.com/maps/search/?api=1&query=${q}`,
    });
    Linking.openURL(url);
  };

  const handleDelete = async () => {
    if (await confirmDialog(t("deleteReport"), t("deleteReportQ"), { ok: t("delete"), cancel: t("cancel") }, true)) {
      await deleteReport(report.id);
      if (router.canGoBack()) router.back();
      else router.replace("/report-status");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("reportDetail")} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Image source={{ uri: report.imageUri }} style={styles.image} />

        <View style={styles.card}>
          <View style={styles.row}>
            <StatusBadge status={report.status} />
            <Text style={styles.date}>{formatDate(report.createdAt, language)}</Text>
          </View>
          <Text style={styles.title}>{report.title}</Text>
          {cat ? (
            <View style={styles.cat}>
              <MaterialIcons name={cat.icon as IconName} size={14} color={C.primaryDark} />
              <Text style={styles.catText}>{t(cat.label)}</Text>
            </View>
          ) : null}

          <View style={[styles.note, { backgroundColor: STATUS_COLOR[report.status].bg }]}>
            <MaterialIcons name="info-outline" size={18} color={STATUS_COLOR[report.status].fg} />
            <Text style={[styles.noteText, { color: STATUS_COLOR[report.status].fg }]}>{t(`${report.status}Note`)}</Text>
          </View>

          <Text style={styles.label}>{t("description")}</Text>
          <Text style={styles.body}>{report.description || t("noDescription")}</Text>

          <Text style={styles.label}>{t("location")}</Text>
          <Text style={styles.body}>
            {loc
              ? loc.address
                ? `${loc.address}\n${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}`
                : `${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}`
              : t("noLocation")}
          </Text>
          {loc ? <Button title={t("openMaps")} icon="map" variant="outline" onPress={openMaps} style={{ marginTop: 12 }} /> : null}
        </View>

        <Button title={t("deleteReport")} icon="delete-outline" variant="danger" onPress={handleDelete} style={{ marginTop: 16 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", height: 280, borderRadius: R.lg, backgroundColor: C.border },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, marginTop: 14, ...shadow },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  date: { fontSize: 12, color: C.textFaint },
  title: { fontSize: 20, fontWeight: "800", color: C.text, marginTop: 10 },
  cat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: C.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginTop: 8,
  },
  catText: { fontSize: 12, color: C.primaryDark, fontWeight: "600" },
  note: { flexDirection: "row", gap: 8, padding: 12, borderRadius: R.md, marginTop: 14, alignItems: "center" },
  noteText: { flex: 1, fontSize: 13, fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "700", color: C.textMuted, marginTop: 16, marginBottom: 4 },
  body: { fontSize: 14, color: C.text, lineHeight: 21 },
});
