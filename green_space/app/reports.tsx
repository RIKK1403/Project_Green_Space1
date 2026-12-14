import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { C, R, STATUS_COLOR, shadow } from "@/constants/ui";
import type { ReportStatus } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { CATEGORIES, useReports } from "@/contexts/ReportsContext";
import { EmptyState, IconName, ScreenHeader } from "@/components/ui-kit";
import { ReportCard } from "@/components/ReportCard";

const STATUSES: ReportStatus[] = ["pending", "approved", "rejected"];

export default function ReportsScreen() {
  const { t } = useLanguage();
  const { reports } = useReports();
  const total = reports.length;

  const byCat = CATEGORIES.map((c) => ({ ...c, n: reports.filter((r) => r.category === c.key).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n);
  const maxCat = Math.max(1, ...byCat.map((c) => c.n));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("reportsTitle")} subtitle={t("reportsSubtitle")} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* RINGKASAN */}
        <View style={styles.grid}>
          <View style={[styles.stat, styles.statTotal]}>
            <MaterialIcons name="assessment" size={22} color={C.white} />
            <Text style={[styles.statNum, { color: C.white }]}>{total}</Text>
            <Text style={[styles.statLabel, { color: "rgba(255,255,255,0.9)" }]}>{t("total")}</Text>
          </View>
          {STATUSES.map((s) => (
            <View key={s} style={styles.stat}>
              <View style={[styles.dot, { backgroundColor: STATUS_COLOR[s].fg }]} />
              <Text style={[styles.statNum, { color: STATUS_COLOR[s].fg }]}>
                {reports.filter((r) => r.status === s).length}
              </Text>
              <Text style={styles.statLabel}>{t(s)}</Text>
            </View>
          ))}
        </View>

        {total === 0 ? (
          <EmptyState
            icon="insert-chart-outlined"
            title={t("noReports")}
            hint={t("noReportsHint")}
            action={{ label: t("makeReport"), onPress: () => router.push("/camera") }}
          />
        ) : (
          <>
            {/* PROPORSI STATUS */}
            <View style={styles.bar}>
              {STATUSES.map((s) => {
                const n = reports.filter((r) => r.status === s).length;
                return n ? <View key={s} style={{ flex: n, backgroundColor: STATUS_COLOR[s].fg }} /> : null;
              })}
            </View>

            {/* PER KATEGORI */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{t("byCategory")}</Text>
              {byCat.map((c) => (
                <View key={c.key} style={styles.catRow}>
                  <MaterialIcons name={c.icon as IconName} size={18} color={C.primary} />
                  <Text style={styles.catLabel}>{t(c.label)}</Text>
                  <View style={styles.catTrack}>
                    <View style={[styles.catFill, { width: `${(c.n / maxCat) * 100}%` }]} />
                  </View>
                  <Text style={styles.catNum}>{c.n}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.section}>{t("reportHistory")}</Text>
            {reports.map((r) => (
              <ReportCard key={r.id} report={r} compact />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  stat: { width: "48.5%", backgroundColor: C.card, borderRadius: R.lg, padding: 16, ...shadow },
  statTotal: { backgroundColor: C.primary },
  dot: { width: 10, height: 10, borderRadius: 5, marginVertical: 6 },
  statNum: { fontSize: 28, fontWeight: "800", marginTop: 4 },
  statLabel: { fontSize: 12, color: C.textMuted, fontWeight: "600" },
  bar: { flexDirection: "row", height: 10, borderRadius: 5, overflow: "hidden", marginTop: 16, backgroundColor: C.border },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, marginTop: 16, ...shadow },
  cardTitle: { fontSize: 15, fontWeight: "700", color: C.text, marginBottom: 10 },
  catRow: { flexDirection: "row", alignItems: "center", paddingVertical: 6, gap: 8 },
  catLabel: { width: 120, fontSize: 13, color: C.text },
  catTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: C.primarySoft, overflow: "hidden" },
  catFill: { height: 8, borderRadius: 4, backgroundColor: C.primary },
  catNum: { width: 24, textAlign: "right", fontWeight: "700", color: C.text },
  section: { fontSize: 16, fontWeight: "800", color: C.text, marginTop: 22, marginBottom: 10 },
});
