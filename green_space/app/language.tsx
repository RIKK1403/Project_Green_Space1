import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { C, R, shadow } from "@/constants/ui";
import { Lang, useLanguage } from "@/contexts/LanguageContext";
import { ScreenHeader } from "@/components/ui-kit";

const LANGS: { code: Lang; name: string; native: string; flag: string }[] = [
  { code: "id", name: "Indonesia", native: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "en", name: "English", native: "English (US)", flag: "🇺🇸" },
];

export default function LanguageScreen() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("language")} />
      <View style={{ padding: 16, gap: 12 }}>
        {LANGS.map((l) => {
          const active = l.code === language;
          return (
            <Pressable
              key={l.code}
              onPress={() => setLanguage(l.code)}
              style={[styles.item, active && styles.itemActive]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
            >
              <Text style={styles.flag}>{l.flag}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{l.name}</Text>
                <Text style={styles.native}>{l.native}</Text>
              </View>
              <MaterialIcons
                name={active ? "radio-button-checked" : "radio-button-unchecked"}
                size={24}
                color={active ? C.primary : C.textFaint}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    padding: 16,
    borderRadius: R.lg,
    borderWidth: 2,
    borderColor: "transparent",
    ...shadow,
  },
  itemActive: { borderColor: C.primary },
  flag: { fontSize: 30, marginRight: 14 },
  name: { fontSize: 16, fontWeight: "700", color: C.text },
  native: { fontSize: 12, color: C.textMuted, marginTop: 2 },
});
