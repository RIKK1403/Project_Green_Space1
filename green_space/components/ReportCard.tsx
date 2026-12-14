import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { C, R, shadow } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { CATEGORIES, Report, formatDate } from "@/contexts/ReportsContext";
import { StatusBadge } from "./ui-kit";

export function ReportCard({ report, compact }: { report: Report; compact?: boolean }) {
  const { t, language } = useLanguage();
  const cat = CATEGORIES.find((c) => c.key === report.category);
  const open = () => router.push({ pathname: "/report/[id]", params: { id: report.id } });

  if (compact) {
    return (
      <Pressable style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]} onPress={open} accessibilityRole="button" accessibilityLabel={report.title}>
        <Image source={{ uri: report.imageUri }} style={styles.thumb} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.title} numberOfLines={1}>{report.title}</Text>
          <View style={styles.metaRow}>
            <MaterialIcons name="location-on" size={13} color={C.textFaint} />
            <Text style={styles.meta} numberOfLines={2}>
              {report.location?.address ||
                (report.location
                  ? `${report.location.latitude.toFixed(4)}, ${report.location.longitude.toFixed(4)}`
                  : t("noLocation"))}
            </Text>
          </View>
          <Text style={styles.date}>{formatDate(report.createdAt, language)}</Text>
        </View>
        <StatusBadge status={report.status} />
      </Pressable>
    );
  }

  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]} onPress={open} accessibilityRole="button" accessibilityLabel={report.title}>
      <Image source={{ uri: report.imageUri }} style={styles.image} />
      <View style={{ padding: 14 }}>
        <View style={styles.topRow}>
          <StatusBadge status={report.status} />
          {cat ? <Text style={styles.cat}>{t(cat.label)}</Text> : null}
        </View>
        <Text style={[styles.title, { fontSize: 15, marginTop: 8 }]}>{report.title}</Text>
        <Text style={styles.date}>{formatDate(report.createdAt, language)}</Text>
        <Text style={styles.note}>{t(`${report.status}Note`)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, overflow: "hidden", marginBottom: 14, ...shadow },
  image: { width: "100%", height: 170, backgroundColor: C.border },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cat: { fontSize: 12, color: C.textMuted, fontWeight: "600" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: R.lg,
    padding: 12,
    marginBottom: 10,
    ...shadow,
  },
  thumb: { width: 64, height: 64, borderRadius: R.md, backgroundColor: C.border },
  title: { fontSize: 14, fontWeight: "700", color: C.text },
  metaRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 4, gap: 2 },
  meta: { fontSize: 12, color: C.textMuted, flex: 1 },
  date: { fontSize: 12, color: C.textFaint, marginTop: 4 },
  note: { fontSize: 13, color: C.textMuted, marginTop: 8, lineHeight: 18 },
});
