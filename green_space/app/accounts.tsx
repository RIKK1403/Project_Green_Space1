import React, { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { C } from "@/constants/ui";
import { useAuth } from "@/contexts/AuthContext";
import { TKey, useLanguage } from "@/contexts/LanguageContext";
import { Button, Card, ErrorText, Field, ScreenHeader } from "@/components/ui-kit";
import { notify } from "@/lib/dialog";

export default function AccountScreen() {
  const { t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [avatar, setAvatar] = useState(user?.avatar);
  const [error, setError] = useState<TKey | null>(null);
  const [saving, setSaving] = useState(false);

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: Platform.OS === "web",
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    let uri = asset.uri;
    if (Platform.OS === "web" && asset.base64 && !uri.startsWith("data:")) {
      uri = `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}`;
    }
    if (Platform.OS !== "web" && FileSystem.documentDirectory) {
      const dest = `${FileSystem.documentDirectory}avatar-${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: uri, to: dest }).then(() => (uri = dest)).catch(() => {});
    }
    setAvatar(uri);
  };

  const save = async () => {
    setError(null);
    setSaving(true);
    const res = await updateProfile({ name, phone, avatar });
    setSaving(false);
    if (!res.ok) return setError(res.error);
    notify(t("success"), t("profileSaved"));
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("editProfile")} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Pressable style={styles.avatarWrap} onPress={pickAvatar} accessibilityRole="button">
            <View style={styles.avatar}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={styles.avatarImg} />
              ) : (
                <MaterialIcons name="person" size={52} color={C.primary} />
              )}
            </View>
            <View style={styles.camBadge}>
              <MaterialIcons name="photo-camera" size={16} color={C.white} />
            </View>
          </Pressable>
          <Text style={styles.email}>{user?.email}</Text>

          <Card style={{ marginTop: 20 }}>
            <ErrorText>{error ? t(error) : null}</ErrorText>
            <Field label={t("fullName")} icon="person-outline" value={name} onChangeText={setName} />
            <Field label={t("email")} icon="mail-outline" value={user?.email} editable={false} style={{ color: C.textFaint }} />
            <Field label={t("phone")} icon="phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Button title={t("save")} icon="check" onPress={save} loading={saving} style={{ marginTop: 6 }} />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarWrap: { alignSelf: "center", marginTop: 8 },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 4,
    borderColor: C.white,
  },
  avatarImg: { width: 110, height: 110 },
  camBadge: {
    position: "absolute",
    right: 4,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: C.white,
  },
  email: { textAlign: "center", color: C.textMuted, marginTop: 10 },
});
