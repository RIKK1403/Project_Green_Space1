import React from "react";
import { FlatList, View } from "react-native";
import { router } from "expo-router";
import { C } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { useReports } from "@/contexts/ReportsContext";
import { EmptyState, ScreenHeader } from "@/components/ui-kit";
import { ReportCard } from "@/components/ReportCard";

export default function HistoryScreen() {
  const { t } = useLanguage();
  const { reports } = useReports();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("history")} />
      <FlatList
        data={reports}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40, flexGrow: 1 }}
        renderItem={({ item }) => <ReportCard report={item} compact />}
        ListEmptyComponent={
          <EmptyState
            icon="history"
            title={t("historyEmpty")}
            hint={t("noReportsHint")}
            action={{ label: t("makeReport"), onPress: () => router.push("/camera") }}
          />
        }
      />
    </View>
  );
}
