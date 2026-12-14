import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { C, R, shadow } from "@/constants/ui";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useReports } from "@/contexts/ReportsContext";
import { MenuRow, ScreenHeader } from "@/components/ui-kit";
import { confirmDialog, notify } from "@/lib/dialog";

export default function SettingsScreen() {
  const { t, language } = useLanguage();
  const { user, logout } = useAuth();
  const { clearMyReports, reports } = useReports();
  const guest = !!user?.isGuest;

  const handleLogout = async () => {
    if (await confirmDialog(t("logOut"), t("logOutQ"), { ok: t("logOut"), cancel: t("cancel") }, true)) {
      await logout();
    }
  };

  const handleClear = async () => {
    if (await confirmDialog(t("deleteData"), t("deleteDataQ"), { ok: t("delete"), cancel: t("cancel") }, true)) {
      await clearMyReports();
      notify(t("success"), t("dataDeleted"));
    }
  };

  const guarded = (path: "/accounts" | "/change-password") => () =>
    guest ? notify(t("accounts"), t("guestCannot")) : router.push(path);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("settings")} showBack={false} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Pressable style={styles.profile} onPress={guarded("/accounts")}>
          <View style={styles.avatar}>
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
            ) : (
              <MaterialIcons name="person" size={30} color={C.primary} />
            )}
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.name}>{guest ? t("guestName") : user?.name}</Text>
            <Text style={styles.sub}>{guest ? t("guestNote") : user?.email}</Text>
            {!guest && user?.phone ? <Text style={styles.sub}>{user.phone}</Text> : null}
          </View>
          {!guest ? (
            <View style={styles.editBtn}>
              <MaterialIcons name="edit" size={18} color={C.primary} />
            </View>
          ) : null}
        </Pressable>

        <Text style={styles.section}>{t("accounts")}</Text>
        <View style={styles.group}>
          <MenuRow icon="person-outline" label={t("editProfile")} onPress={guarded("/accounts")} />
          <MenuRow icon="lock-outline" label={t("changePassword")} onPress={guarded("/change-password")} />
          <MenuRow
            icon="history"
            label={t("history")}
            onPress={() => router.push("/history")}
            right={<Text style={styles.count}>{reports.length}</Text>}
          />
          <MenuRow
            icon="language"
            label={t("language")}
            onPress={() => router.push("/language")}
            right={<Text style={styles.value}>{language === "id" ? "Indonesia" : "English"}</Text>}
            last
          />
        </View>

        <Text style={styles.section}>{t("about")}</Text>
        <View style={styles.group}>
          <MenuRow icon="help-outline" label={t("helpCenter")} onPress={() => router.push("/help")} />
          <MenuRow icon="info-outline" label={t("about")} onPress={() => router.push("/about")} last />
        </View>

        <View style={[styles.group, { marginTop: 20 }]}>
          <MenuRow icon="delete-sweep" label={t("deleteData")} onPress={handleClear} danger />
          <MenuRow icon="logout" label={t("logOut")} onPress={handleLogout} danger last right={<View />} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    padding: 16,
    borderRadius: R.lg,
    ...shadow,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: { width: 60, height: 60 },
  name: { fontSize: 17, fontWeight: "700", color: C.text },
  sub: { fontSize: 13, color: C.textMuted, marginTop: 2 },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  section: { fontSize: 13, fontWeight: "700", color: C.textMuted, marginTop: 22, marginBottom: 8, marginLeft: 4 },
  group: { backgroundColor: C.card, borderRadius: R.lg, overflow: "hidden", ...shadow },
  count: {
    backgroundColor: C.primarySoft,
    color: C.primaryDark,
    fontWeight: "700",
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: "hidden",
  },
  value: { color: C.textFaint, fontSize: 13 },
});
