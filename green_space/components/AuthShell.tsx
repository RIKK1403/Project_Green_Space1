import React from "react";
import { ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, R, shadow } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";

const HERO = "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=70";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { t, language, setLanguage } = useLanguage();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
        <ImageBackground source={{ uri: HERO }} style={[styles.hero, { paddingTop: insets.top + 16 }]} imageStyle={styles.heroImg}>
          <View style={styles.overlay} />
          <Pressable
            style={styles.langBtn}
            onPress={() => setLanguage(language === "id" ? "en" : "id")}
            accessibilityRole="button"
          >
            <MaterialIcons name="translate" size={16} color={C.white} />
            <Text style={styles.langText}>{language.toUpperCase()}</Text>
          </Pressable>
          <View style={styles.logo}>
            <MaterialIcons name="eco" size={36} color={C.primary} />
          </View>
          <Text style={styles.brand}>{t("appName")}</Text>
          <Text style={styles.tagline}>{t("tagline")}</Text>
        </ImageBackground>

        <View style={styles.cardWrap}>
          <View style={styles.card}>
            <Text style={styles.title}>{title}</Text>
            {children}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingBottom: 64, paddingHorizontal: 20 },
  heroImg: { borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 80, 42, 0.62)",
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  langBtn: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  langText: { color: C.white, fontWeight: "700", fontSize: 12 },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  brand: { fontSize: 28, fontWeight: "800", color: C.white, letterSpacing: 3, marginTop: 12 },
  tagline: { fontSize: 13, color: "rgba(255,255,255,0.9)", marginTop: 4 },
  cardWrap: { paddingHorizontal: 20, marginTop: -40, alignItems: "center" },
  card: {
    backgroundColor: C.card,
    borderRadius: R.xl,
    padding: 22,
    width: "100%",
    maxWidth: 480,
    ...shadow,
  },
  title: { fontSize: 22, fontWeight: "800", color: C.text, marginBottom: 18 },
});

export const authStyles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", marginBottom: 18 },
  rowText: { marginLeft: 8, color: C.textMuted, fontSize: 14 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 16 },
  line: { flex: 1, height: 1, backgroundColor: C.border },
  or: { marginHorizontal: 10, color: C.textFaint, fontSize: 12 },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 18 },
  footerText: { color: C.textMuted, fontSize: 14 },
  link: { color: C.primary, fontWeight: "700", fontSize: 14, marginLeft: 4 },
});
