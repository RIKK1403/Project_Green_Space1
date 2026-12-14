import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { C } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, ScreenHeader } from "@/components/ui-kit";

export default function AboutScreen() {
  const { t } = useLanguage();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("about")} />
      <ScrollView contentContainerStyle={{ padding: 16, alignItems: "stretch" }}>
        <View style={styles.logo}>
          <MaterialIcons name="eco" size={48} color={C.white} />
        </View>
        <Text style={styles.brand}>{t("appName")}</Text>
        <Text style={styles.version}>
          {t("version")} {Constants.expoConfig?.version ?? "1.0.0"}
        </Text>
        <Card style={{ marginTop: 20 }}>
          <Text style={styles.body}>{t("aboutText")}</Text>
        </Card>
        <Card style={{ marginTop: 12 }}>
          <Text style={styles.label}>Data</Text>
          <Text style={styles.body}>• Mongabay Indonesia (RSS)</Text>
          <Text style={styles.body}>• OpenAlex (api.openalex.org)</Text>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 12,
  },
  brand: { textAlign: "center", fontSize: 22, fontWeight: "800", color: C.text, letterSpacing: 2, marginTop: 12 },
  version: { textAlign: "center", color: C.textMuted, marginTop: 4 },
  label: { fontSize: 13, fontWeight: "700", color: C.textMuted, marginBottom: 6 },
  body: { fontSize: 14, color: C.text, lineHeight: 21 },
});
