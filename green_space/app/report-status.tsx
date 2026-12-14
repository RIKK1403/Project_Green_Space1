import React, { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { C } from "@/constants/ui";
import type { ReportStatus } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { useReports } from "@/contexts/ReportsContext";
import { EmptyState, ScreenHeader } from "@/components/ui-kit";
import { ReportCard } from "@/components/ReportCard";

type Filter = "all" | ReportStatus;
const FILTERS: Filter[] = ["all", "pending", "approved", "rejected"];

export default function StatusScreen() {
  const { t } = useLanguage();
  const { reports } = useReports();
  const [filter, setFilter] = useState<Filter>("all");
  const data = filter === "all" ? reports : reports.filter((r) => r.status === filter);
  const count = (f: Filter) => (f === "all" ? reports.length : reports.filter((r) => r.status === f).length);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("statusTitle")} subtitle={t("statusSubtitle")} />
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <Pressable key={f} onPress={() => setFilter(f)} style={[styles.tab, active && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: active }}>
                <Text style={[styles.tabText, active && { color: C.white }]}>
                  {t(f)} ({count(f)})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={data}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 40, flexGrow: 1 }}
        renderItem={({ item }) => <ReportCard report={item} />}
        ListEmptyComponent={
          <EmptyState
            icon="photo-camera"
            title={t("noReports")}
            hint={t("noReportsHint")}
            action={{ label: t("makeReport"), onPress: () => router.push("/camera") }}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tab: {
    paddingHorizontal: 16,
    minHeight: 40,
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  tabActive: { backgroundColor: C.primary, borderColor: C.primary },
  tabText: { fontSize: 13, fontWeight: "600", color: C.text },
});
